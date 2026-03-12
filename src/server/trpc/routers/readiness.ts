import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { router, userProcedure } from '../trpc';
import { calculateReadinessIndex, type ReadinessInput } from '@/lib/calculators/readiness-index';
import { universities as allUniversities } from '@/lib/universities-data';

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

export const readinessRouter = router({
  getScore: userProcedure.query(async ({ ctx }) => {
    const studentId = await resolveStudentId(ctx.supabase, ctx.profileId);
    if (!studentId) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'Student record not found. Please complete onboarding first.',
      });
    }

    const [studentResult, collegeListResult, essaysResult, tasksResult, financialAidResult] =
      await Promise.all([
        ctx.supabase
          .from('students')
          .select(
            `
          gpa_weighted, gpa_unweighted, sat_total, act_composite,
          graduation_year, service_hours, extracurriculars, honors_awards,
          work_experience,
          families!students_family_id_fkey (
            household_income_range, fafsa_efc
          )
        `,
          )
          .eq('id', studentId)
          .single(),
        ctx.supabase
          .from('college_list')
          .select('category, application_status, university_id')
          .eq('student_id', studentId),
        ctx.supabase.from('essays').select('status').eq('student_id', studentId),
        ctx.supabase.from('tasks').select('status').eq('student_id', studentId),
        ctx.supabase.from('financial_aid').select('status').eq('student_id', studentId),
      ]);

    if (!studentResult.data) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch student data.',
      });
    }

    const student = studentResult.data;
    const collegeList = collegeListResult.data ?? [];
    const essays = essaysResult.data ?? [];
    const tasks = tasksResult.data ?? [];
    const financialAid = financialAidResult.data ?? [];

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const family = (student as any).families as {
      household_income_range: string | null;
      fafsa_efc: string | null;
    } | null;

    const universityIds = new Set(
      collegeList.map((c: { university_id: string }) => c.university_id),
    );
    const targetUniversities = allUniversities.filter((u) => universityIds.has(u.university_id));

    const input: ReadinessInput = {
      student: {
        gpa_weighted: student.gpa_weighted,
        gpa_unweighted: student.gpa_unweighted,
        sat_total: student.sat_total,
        act_composite: student.act_composite,
        graduation_year: student.graduation_year,
        service_hours: student.service_hours ?? 0,
        extracurriculars: (student.extracurriculars ??
          []) as ReadinessInput['student']['extracurriculars'],
        honors_awards: (student.honors_awards ?? []) as ReadinessInput['student']['honors_awards'],
        work_experience: (student.work_experience ?? []) as unknown[],
      },
      courses: [],
      collegeList: collegeList.map((c) => ({
        category: c.category,
        application_status: c.application_status,
      })),
      universities: targetUniversities,
      essays: essays.map((e) => ({ status: e.status })),
      tasks: tasks.map((t) => ({ status: t.status })),
      financialAid: financialAid.map((a) => ({ status: a.status })),
      family,
    };

    const result = calculateReadinessIndex(input);

    // Upsert daily snapshot (fire-and-forget)
    ctx.supabase
      .from('readiness_snapshots')
      .upsert(
        {
          student_id: studentId,
          overall_score: result.overall,
          academic_score: result.academic.score,
          activities_score: result.activities.score,
          progress_score: result.progress.score,
          financial_score: result.financial.score,
          breakdown: {
            academic: result.academic.breakdown,
            activities: result.activities.breakdown,
            progress: result.progress.breakdown,
            financial: result.financial.breakdown,
          },
          snapshot_date: new Date().toISOString().split('T')[0],
        },
        { onConflict: 'student_id,snapshot_date' },
      )
      .then(() => {});

    return result;
  }),

  getHistory: userProcedure
    .input(
      z.object({
        days: z.number().int().min(1).max(365).default(30),
      }),
    )
    .query(async ({ ctx, input }) => {
      const studentId = await resolveStudentId(ctx.supabase, ctx.profileId);
      if (!studentId) return [];

      const since = new Date();
      since.setDate(since.getDate() - input.days);

      const { data } = await ctx.supabase
        .from('readiness_snapshots')
        .select(
          'overall_score, academic_score, activities_score, progress_score, financial_score, snapshot_date',
        )
        .eq('student_id', studentId)
        .gte('snapshot_date', since.toISOString().split('T')[0])
        .order('snapshot_date', { ascending: true });

      return data ?? [];
    }),
});
