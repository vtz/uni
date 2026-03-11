import { router, userProcedure } from '../trpc';
import { essayCreateSchema, essayUpdateSchema } from '@/lib/validators/essay';
import { z } from 'zod';
import { TRPCError } from '@trpc/server';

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

export const essayRouter = router({
  list: userProcedure
    .input(
      z
        .object({
          collegeListId: z.string().uuid().optional(),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      const studentId = await resolveStudentId(ctx.supabase, ctx.profileId);
      if (!studentId) return [];

      let query = ctx.supabase
        .from('essays')
        .select('*, universities(name, slug)')
        .eq('student_id', studentId)
        .order('updated_at', { ascending: false });

      if (input?.collegeListId) {
        query = query.eq('college_list_id', input.collegeListId);
      }

      const { data } = await query;
      return data ?? [];
    }),

  getById: userProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const studentId = await resolveStudentId(ctx.supabase, ctx.profileId);
      if (!studentId) return null;

      const { data } = await ctx.supabase
        .from('essays')
        .select('*, universities(name, slug)')
        .eq('id', input.id)
        .eq('student_id', studentId)
        .single();

      return data ?? null;
    }),

  create: userProcedure.input(essayCreateSchema).mutation(async ({ ctx, input }) => {
    const studentId = await resolveStudentId(ctx.supabase, ctx.profileId);

    if (!studentId) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'Student record not found. Please complete onboarding first.',
      });
    }

    const { data, error } = await ctx.supabase
      .from('essays')
      .insert({
        student_id: studentId,
        college_list_id: input.college_list_id,
        university_id: input.university_id,
        title: input.title,
        prompt: input.prompt,
        essay_type: input.essay_type,
        word_limit: input.word_limit,
      })
      .select()
      .single();

    if (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: `Failed to create essay: ${error.message}`,
      });
    }

    return { id: data.id, success: true };
  }),

  update: userProcedure.input(essayUpdateSchema).mutation(async ({ ctx, input }) => {
    const studentId = await resolveStudentId(ctx.supabase, ctx.profileId);

    if (!studentId) {
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Student record not found.' });
    }

    const { id, ...updates } = input;

    if (updates.current_content) {
      (updates as Record<string, unknown>).word_count = updates.current_content
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;
    }

    const { error } = await ctx.supabase
      .from('essays')
      .update(updates)
      .eq('id', id)
      .eq('student_id', studentId);

    if (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: `Failed to update essay: ${error.message}`,
      });
    }

    return { success: true };
  }),

  requestAIFeedback: userProcedure
    .input(z.object({ essayId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const studentId = await resolveStudentId(ctx.supabase, ctx.profileId);
      if (!studentId) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Student record not found.' });
      }

      const { data: essay } = await ctx.supabase
        .from('essays')
        .select('current_content, prompt, word_limit')
        .eq('id', input.essayId)
        .eq('student_id', studentId)
        .single();

      if (!essay?.current_content) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Essay has no content to review.',
        });
      }

      // AI feedback will be implemented in Phase 2 (AI Agents).
      // For now, return a placeholder acknowledging the request.
      return {
        feedback: 'AI feedback will be available once the AI Agents module is implemented.',
        score: 0,
        areas: [] as string[],
      };
    }),
});
