import { z } from 'zod';
import { router, publicProcedure } from '../trpc';
import { universities, getUniversityBySlug, type University } from '@/lib/universities-data';

export const universityRouter = router({
  list: publicProcedure
    .input(
      z
        .object({
          search: z.string().optional(),
          type: z.enum(['public', 'private', 'all']).default('all'),
          limit: z.number().int().min(1).max(50).default(20),
          offset: z.number().int().min(0).default(0),
        })
        .optional(),
    )
    .query(async ({ input }) => {
      const { search, type = 'all', limit = 20, offset = 0 } = input ?? {};

      let filtered: University[] = universities;

      if (type !== 'all') {
        filtered = filtered.filter((u) => u.type === type);
      }

      if (search) {
        const q = search.toLowerCase();
        filtered = filtered.filter(
          (u) =>
            u.name.toLowerCase().includes(q) ||
            u.short_name.toLowerCase().includes(q) ||
            u.city.toLowerCase().includes(q),
        );
      }

      const total = filtered.length;
      const page = filtered.slice(offset, offset + limit);

      return {
        universities: page,
        total,
        hasMore: offset + limit < total,
      };
    }),

  getBySlug: publicProcedure
    .input(z.object({ slug: z.string().min(1) }))
    .query(async ({ input }) => {
      return getUniversityBySlug(input.slug) ?? null;
    }),

  getEssayPrompts: publicProcedure
    .input(z.object({ slug: z.string().min(1) }))
    .query(async ({ input }) => {
      const uni = getUniversityBySlug(input.slug);
      if (!uni) return [];
      return uni.application.essays.prompts ?? [];
    }),
});
