import { z } from 'zod';
import { router, adminProcedure } from '../trpc';
import { createAdminSupabaseClient } from '@/lib/db/supabase-admin';

export const adminRouter = router({
  listStudents: adminProcedure
    .input(
      z
        .object({
          limit: z.number().int().min(1).max(100).default(50),
          offset: z.number().int().min(0).default(0),
        })
        .optional(),
    )
    .query(async ({ input }) => {
      const { limit = 50, offset = 0 } = input ?? {};
      const supabase = createAdminSupabaseClient();

      const { data, error, count } = await supabase
        .from('students')
        .select(
          `
          id,
          profile_id,
          high_school_name,
          graduation_year,
          gpa_unweighted,
          gpa_weighted,
          sat_total,
          act_composite,
          bright_futures_tier,
          bright_futures_eligible,
          service_hours,
          intended_major,
          class_rank,
          class_size,
          is_first_generation,
          extracurriculars,
          honors_awards,
          profiles!students_profile_id_fkey (
            full_name,
            email,
            avatar_url
          ),
          families!students_family_id_fkey (
            name,
            primary_language,
            household_income_range,
            country_of_origin
          )
        `,
          { count: 'exact' },
        )
        .order('gpa_weighted', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) {
        throw new Error(`Failed to fetch students: ${error.message}`);
      }

      return {
        students: data ?? [],
        total: count ?? 0,
        hasMore: (count ?? 0) > offset + limit,
      };
    }),

  getStudentDetail: adminProcedure
    .input(z.object({ studentId: z.string().uuid() }))
    .query(async ({ input }) => {
      const supabase = createAdminSupabaseClient();

      const { data, error } = await supabase
        .from('students')
        .select(
          `
          *,
          profiles!students_profile_id_fkey (
            id,
            full_name,
            email,
            avatar_url,
            phone,
            preferred_locale,
            onboarding_completed,
            created_at
          ),
          families!students_family_id_fkey (
            id,
            name,
            primary_language,
            household_income_range,
            country_of_origin,
            fafsa_efc,
            special_circumstances,
            family_members (
              full_name,
              relationship,
              email,
              phone,
              occupation,
              education_level,
              alma_mater
            )
          )
        `,
        )
        .eq('id', input.studentId)
        .single();

      if (error) {
        throw new Error(`Failed to fetch student: ${error.message}`);
      }

      return data;
    }),
});
