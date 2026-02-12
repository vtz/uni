import { z } from 'zod';
import { router, publicProcedure } from '../trpc';

export const universityRouter = router({
  list: publicProcedure
    .input(
      z
        .object({
          state: z.string().default('FL'),
          search: z.string().optional(),
          limit: z.number().int().min(1).max(50).default(20),
          offset: z.number().int().min(0).default(0),
        })
        .optional(),
    )
    .query(async ({ input }) => {
      const { state = 'FL', search, limit = 20, offset = 0 } = input ?? {};

      // TODO: Replace with actual Supabase query
      void state;
      void search;
      void limit;
      void offset;

      return {
        universities: [],
        total: 0,
        hasMore: false,
      };
    }),

  getBySlug: publicProcedure
    .input(z.object({ slug: z.string().min(1) }))
    .query(async ({ input }) => {
      void input;
      // TODO: Replace with actual Supabase query
      return null;
    }),

  getEssayPrompts: publicProcedure
    .input(z.object({ universityId: z.string().uuid() }))
    .query(async ({ input }) => {
      void input;
      // TODO: Replace with actual Supabase query
      return [];
    }),
});
