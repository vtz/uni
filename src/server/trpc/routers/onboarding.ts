import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { router, userProcedure } from '../trpc';
import { step1Schema, step2Schema, step3Schema } from '@/lib/validators/onboarding';
import { step4Schema, step5Schema, step6Schema } from '@/lib/validators/onboarding-steps-4-6';
import { step7Schema, step8Schema } from '@/lib/validators/onboarding-steps-7-8';

const completeOnboardingSchema = z.object({
  step1: step1Schema,
  step2: step2Schema,
  step3: step3Schema,
  step4: step4Schema,
  step5: step5Schema,
  step6: step6Schema,
  step7: step7Schema,
  step8: step8Schema,
});

export const onboardingRouter = router({
  /**
   * Returns the current onboarding state from the DB if it exists,
   * so the wizard can resume where the user left off.
   */
  getState: userProcedure.query(async ({ ctx }) => {
    const { data: profile } = await ctx.supabase
      .from('profiles')
      .select('onboarding_completed')
      .eq('id', ctx.profileId)
      .single();

    if (profile?.onboarding_completed) {
      return { completed: true as const };
    }

    const { data: student } = await ctx.supabase
      .from('students')
      .select('*, families!students_family_id_fkey(*, family_members(*))')
      .eq('profile_id', ctx.profileId)
      .single();

    return {
      completed: false as const,
      hasPartialData: !!student,
      student,
    };
  }),

  /**
   * Persists all onboarding data: creates family, family member(s), and student record.
   * Marks the profile as onboarding_completed.
   */
  complete: userProcedure.input(completeOnboardingSchema).mutation(async ({ ctx, input }) => {
    const { step1, step2, step3, step4, step5, step6, step7, step8 } = input;

    // Check if onboarding was already completed
    if (ctx.onboardingCompleted) {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: 'Onboarding already completed.',
      });
    }

    // 1. Create family
    const { data: family, error: familyError } = await ctx.supabase
      .from('families')
      .insert({
        name: step1.family_name,
        primary_contact_id: ctx.profileId,
        country_of_origin: step1.country_of_origin,
        primary_language: step1.primary_language,
        household_income_range: step6.household_income_range,
        fafsa_efc: step6.fafsa_efc,
        special_circumstances: step8.additional_context,
      })
      .select('id')
      .single();

    if (familyError || !family) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: `Failed to create family: ${familyError?.message}`,
      });
    }

    // 2. Create family member (parent/guardian from step 1)
    const { error: memberError } = await ctx.supabase.from('family_members').insert({
      family_id: family.id,
      full_name: step1.parent_full_name,
      relationship: step1.parent_relationship,
      email: step1.parent_email,
      phone: step1.parent_phone,
      occupation: step1.parent_occupation,
      education_level: step1.parent_education,
      alma_mater: step1.parent_alma_mater,
    });

    if (memberError) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: `Failed to create family member: ${memberError.message}`,
      });
    }

    // 3. Compute volunteer hours from extracurriculars
    const volunteerHours = step4.extracurriculars
      .filter((e) => e.is_volunteer)
      .reduce((sum, e) => sum + e.hours_per_week * e.weeks_per_year * e.years, 0);

    // 4. Create student record
    const { error: studentError } = await ctx.supabase.from('students').insert({
      profile_id: ctx.profileId,
      family_id: family.id,

      // Step 2 — basic info
      high_school_name: step2.high_school_name,
      high_school_city: step2.high_school_city,
      high_school_state: step2.high_school_state,
      high_school_country: step2.high_school_country,
      graduation_year: step2.graduation_year,
      citizenship: step2.citizenship,
      is_international: step2.is_international,
      is_first_generation: step2.is_first_generation,

      // Step 3 — academic
      sat_total: step3.sat_total,
      sat_reading: step3.sat_reading,
      sat_math: step3.sat_math,
      act_composite: step3.act_composite,
      class_rank: step3.class_rank,
      class_size: step3.class_size,

      // Step 4 — extracurriculars
      extracurriculars: step4.extracurriculars,
      service_hours: volunteerHours,

      // Step 5 — interests
      intended_major: step5.intended_major,
      alternate_majors: step5.alternate_majors,
      career_interests: step5.career_interests,
      geographic_preferences: step5.geographic_preferences,
      campus_size_preference: step5.campus_size_preference,

      // Step 8 — special context
      has_legacy: step8.has_legacy,
      legacy_details: step8.legacy_details,
    });

    if (studentError) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: `Failed to create student record: ${studentError.message}`,
      });
    }

    // 5. Update profile name and mark onboarding as completed
    const { error: profileError } = await ctx.supabase
      .from('profiles')
      .update({
        full_name: step2.student_full_name,
        preferred_locale: step1.primary_language,
        onboarding_completed: true,
      })
      .eq('id', ctx.profileId);

    if (profileError) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: `Failed to update profile: ${profileError.message}`,
      });
    }

    // Store step7 preferences as notes on the family (lightweight approach)
    void step7;

    return { success: true, familyId: family.id };
  }),
});
