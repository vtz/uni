import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { router, publicProcedure, userProcedure, adminProcedure } from '../trpc';
import { createAdminSupabaseClient } from '@/lib/db/supabase-admin';
import { testimonialCreateSchema, testimonialUpdateSchema } from '@/lib/validators/testimonial';

export const testimonialRouter = router({
  list: publicProcedure
    .input(
      z
        .object({
          featuredOnly: z.boolean().default(false),
          limit: z.number().int().min(1).max(50).default(10),
          offset: z.number().int().min(0).default(0),
        })
        .optional(),
    )
    .query(async ({ input }) => {
      const { featuredOnly = false, limit = 10, offset = 0 } = input ?? {};
      const supabase = createAdminSupabaseClient();

      let query = supabase
        .from('testimonials')
        .select(
          'id, author_name, author_role, author_avatar_url, university_name, graduation_year, content, rating, is_featured, display_order, created_at',
          { count: 'exact' },
        )
        .eq('is_approved', true)
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (featuredOnly) {
        query = query.eq('is_featured', true);
      }

      const { data, error, count } = await query.range(offset, offset + limit - 1);

      if (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: `Failed to fetch testimonials: ${error.message}`,
        });
      }

      return {
        testimonials: data ?? [],
        total: count ?? 0,
        hasMore: (count ?? 0) > offset + limit,
      };
    }),

  submit: userProcedure.input(testimonialCreateSchema).mutation(async ({ ctx, input }) => {
    const { data, error } = await ctx.supabase
      .from('testimonials')
      .insert({
        profile_id: ctx.profileId,
        author_name: input.author_name,
        author_role: input.author_role,
        author_avatar_url: input.author_avatar_url,
        university_name: input.university_name,
        graduation_year: input.graduation_year,
        content: input.content,
        rating: input.rating,
        is_approved: false,
        is_featured: false,
      })
      .select('id')
      .single();

    if (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: `Failed to submit testimonial: ${error.message}`,
      });
    }

    return { id: data.id, success: true };
  }),

  adminList: adminProcedure
    .input(
      z
        .object({
          approvedOnly: z.boolean().optional(),
          limit: z.number().int().min(1).max(100).default(50),
          offset: z.number().int().min(0).default(0),
        })
        .optional(),
    )
    .query(async ({ input }) => {
      const { approvedOnly, limit = 50, offset = 0 } = input ?? {};
      const supabase = createAdminSupabaseClient();

      let query = supabase
        .from('testimonials')
        .select('*, profiles(full_name, email)', { count: 'exact' })
        .order('created_at', { ascending: false });

      if (approvedOnly !== undefined) {
        query = query.eq('is_approved', approvedOnly);
      }

      const { data, error, count } = await query.range(offset, offset + limit - 1);

      if (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: `Failed to fetch testimonials: ${error.message}`,
        });
      }

      return {
        testimonials: data ?? [],
        total: count ?? 0,
        hasMore: (count ?? 0) > offset + limit,
      };
    }),

  approve: adminProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        is_approved: z.boolean(),
      }),
    )
    .mutation(async ({ input }) => {
      const supabase = createAdminSupabaseClient();

      const { error } = await supabase
        .from('testimonials')
        .update({ is_approved: input.is_approved })
        .eq('id', input.id);

      if (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: `Failed to update testimonial: ${error.message}`,
        });
      }

      return { success: true };
    }),

  update: adminProcedure.input(testimonialUpdateSchema).mutation(async ({ input }) => {
    const supabase = createAdminSupabaseClient();
    const { id, ...updates } = input;

    const { error } = await supabase.from('testimonials').update(updates).eq('id', id);

    if (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: `Failed to update testimonial: ${error.message}`,
      });
    }

    return { success: true };
  }),

  delete: adminProcedure.input(z.object({ id: z.string().uuid() })).mutation(async ({ input }) => {
    const supabase = createAdminSupabaseClient();

    const { error } = await supabase.from('testimonials').delete().eq('id', input.id);

    if (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: `Failed to delete testimonial: ${error.message}`,
      });
    }

    return { success: true };
  }),
});
