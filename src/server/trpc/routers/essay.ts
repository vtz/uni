import { router, protectedProcedure } from '../trpc';
import { essayCreateSchema, essayUpdateSchema } from '@/lib/validators/essay';
import { z } from 'zod';

export const essayRouter = router({
  list: protectedProcedure
    .input(
      z
        .object({
          collegeListId: z.string().uuid().optional(),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      void ctx;
      void input;
      // TODO: Fetch essays
      return [];
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      void ctx;
      void input;
      // TODO: Fetch essay by ID
      return null;
    }),

  create: protectedProcedure.input(essayCreateSchema).mutation(async ({ ctx, input }) => {
    void ctx;
    void input;
    // TODO: Create essay
    return { id: '', success: true };
  }),

  update: protectedProcedure.input(essayUpdateSchema).mutation(async ({ ctx, input }) => {
    void ctx;
    void input;
    // TODO: Update essay
    return { success: true };
  }),

  requestAIFeedback: protectedProcedure
    .input(z.object({ essayId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      void ctx;
      void input;
      // TODO: Send essay to AI agent for feedback
      return { feedback: '', score: 0, areas: [] };
    }),
});
