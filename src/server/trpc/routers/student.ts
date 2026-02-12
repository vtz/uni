import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { studentProfileSchema } from '@/lib/validators/student';

export const studentRouter = router({
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    void ctx;
    // TODO: Fetch student profile from Supabase
    return null;
  }),

  updateProfile: protectedProcedure
    .input(studentProfileSchema.partial())
    .mutation(async ({ ctx, input }) => {
      void ctx;
      void input;
      // TODO: Update student profile in Supabase
      return { success: true };
    }),

  getCollegeList: protectedProcedure.query(async ({ ctx }) => {
    void ctx;
    // TODO: Fetch college list
    return [];
  }),

  addToCollegeList: protectedProcedure
    .input(
      z.object({
        universityId: z.string().uuid(),
        category: z.enum(['safety', 'target', 'reach']).default('target'),
        interestLevel: z.number().int().min(1).max(10).default(5),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      void ctx;
      void input;
      // TODO: Add university to college list
      return { success: true };
    }),

  removeFromCollegeList: protectedProcedure
    .input(z.object({ collegeListId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      void ctx;
      void input;
      // TODO: Remove from college list
      return { success: true };
    }),
});
