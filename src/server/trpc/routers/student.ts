import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { router, userProcedure } from '../trpc';
import { studentProfileSchema } from '@/lib/validators/student';

async function resolveStudentId(
  supabase: ReturnType<typeof import('@/lib/db/supabase-admin').createAdminSupabaseClient>,
  profileId: string,
): Promise<string | null> {
  const { data } = await supabase
    .from('students')
    .select('id')
    .eq('profile_id', profileId)
    .single();
  return data?.id ?? null;
}

export const studentRouter = router({
  getProfile: userProcedure.query(async ({ ctx }) => {
    const { data: student } = await ctx.supabase
      .from('students')
      .select(
        `
        *,
        profiles!students_profile_id_fkey (
          id, full_name, email, avatar_url, preferred_locale, onboarding_completed
        ),
        families!students_family_id_fkey (
          id, name, primary_language, household_income_range, country_of_origin
        )
      `,
      )
      .eq('profile_id', ctx.profileId)
      .single();

    return student ?? null;
  }),

  updateProfile: userProcedure
    .input(studentProfileSchema.partial())
    .mutation(async ({ ctx, input }) => {
      const studentId = await resolveStudentId(ctx.supabase, ctx.profileId);

      if (!studentId) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Student record not found. Please complete onboarding first.',
        });
      }

      const { error } = await ctx.supabase.from('students').update(input).eq('id', studentId);

      if (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: `Failed to update profile: ${error.message}`,
        });
      }

      return { success: true };
    }),

  getCollegeList: userProcedure.query(async ({ ctx }) => {
    const studentId = await resolveStudentId(ctx.supabase, ctx.profileId);
    if (!studentId) return [];

    const { data } = await ctx.supabase
      .from('college_list')
      .select('*, universities(*)')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });

    return data ?? [];
  }),

  addToCollegeList: userProcedure
    .input(
      z.object({
        universityId: z.string().uuid(),
        category: z.enum(['safety', 'target', 'reach']).default('target'),
        interestLevel: z.number().int().min(1).max(10).default(5),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const studentId = await resolveStudentId(ctx.supabase, ctx.profileId);

      if (!studentId) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Student record not found.',
        });
      }

      const { data, error } = await ctx.supabase
        .from('college_list')
        .upsert(
          {
            student_id: studentId,
            university_id: input.universityId,
            category: input.category,
            interest_level: input.interestLevel,
          },
          { onConflict: 'student_id,university_id' },
        )
        .select()
        .single();

      if (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: `Failed to add to college list: ${error.message}`,
        });
      }

      return { success: true, id: data.id };
    }),

  removeFromCollegeList: userProcedure
    .input(z.object({ collegeListId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const studentId = await resolveStudentId(ctx.supabase, ctx.profileId);

      if (!studentId) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Student record not found.' });
      }

      const { error } = await ctx.supabase
        .from('college_list')
        .delete()
        .eq('id', input.collegeListId)
        .eq('student_id', studentId);

      if (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: `Failed to remove from college list: ${error.message}`,
        });
      }

      return { success: true };
    }),
});
