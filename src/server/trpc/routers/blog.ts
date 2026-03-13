import { TRPCError } from '@trpc/server';
import { router, publicProcedure, adminProcedure } from '../trpc';
import { createAdminSupabaseClient } from '@/lib/db/supabase-admin';
import {
  blogPostCreateSchema,
  blogPostUpdateSchema,
  blogFiltersSchema,
  blogCategoryCreateSchema,
} from '@/lib/validators/blog';
import { z } from 'zod';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

export const blogRouter = router({
  // ── Public ──────────────────────────────────────────────

  list: publicProcedure.input(blogFiltersSchema.optional()).query(async ({ input }) => {
    const { category, locale, search, limit = 12, offset = 0 } = input ?? {};
    const supabase = createAdminSupabaseClient();

    let query = supabase
      .from('blog_posts')
      .select(
        `
          id, slug, title, excerpt, cover_image_url, locale, status,
          published_at, created_at,
          blog_categories!blog_posts_category_id_fkey ( id, name, label_en, label_pt_br, label_es ),
          profiles!blog_posts_author_id_fkey ( id, full_name, avatar_url )
        `,
        { count: 'exact' },
      )
      .eq('status', 'published')
      .order('published_at', { ascending: false });

    if (category) query = query.eq('category_id', category);
    if (locale) query = query.eq('locale', locale);

    if (search) {
      query = query.textSearch('search_vector', search, {
        type: 'websearch',
        config: 'english',
      });
    }

    const { data, error, count } = await query.range(offset, offset + limit - 1);

    if (error) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: error.message });

    return {
      posts: data ?? [],
      total: count ?? 0,
      hasMore: (count ?? 0) > offset + limit,
    };
  }),

  getBySlug: publicProcedure
    .input(z.object({ slug: z.string().min(1) }))
    .query(async ({ input }) => {
      const supabase = createAdminSupabaseClient();

      const { data, error } = await supabase
        .from('blog_posts')
        .select(
          `
          id, slug, title, excerpt, content, cover_image_url, locale, status,
          published_at, created_at, translation_group_id,
          blog_categories!blog_posts_category_id_fkey ( id, name, label_en, label_pt_br, label_es ),
          profiles!blog_posts_author_id_fkey ( id, full_name, avatar_url )
        `,
        )
        .eq('slug', input.slug)
        .eq('status', 'published')
        .single();

      if (error || !data) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Blog post not found' });
      }

      // Fetch translations if part of a group
      let translations: { slug: string; locale: string; title: string }[] = [];
      if (data.translation_group_id) {
        const { data: siblings } = await supabase
          .from('blog_posts')
          .select('slug, locale, title')
          .eq('translation_group_id', data.translation_group_id)
          .eq('status', 'published')
          .neq('id', data.id);

        translations = siblings ?? [];
      }

      return { ...data, translations };
    }),

  search: publicProcedure
    .input(
      z.object({ query: z.string().min(1), limit: z.number().int().min(1).max(20).default(10) }),
    )
    .query(async ({ input }) => {
      const supabase = createAdminSupabaseClient();

      const { data, error } = await supabase
        .from('blog_posts')
        .select(
          `
          id, slug, title, excerpt, cover_image_url, locale, published_at,
          blog_categories!blog_posts_category_id_fkey ( id, name, label_en ),
          profiles!blog_posts_author_id_fkey ( id, full_name, avatar_url )
        `,
        )
        .eq('status', 'published')
        .textSearch('search_vector', input.query, { type: 'websearch', config: 'english' })
        .limit(input.limit);

      if (error) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: error.message });

      return data ?? [];
    }),

  getRelated: publicProcedure
    .input(z.object({ postId: z.string().uuid(), categoryId: z.string().uuid() }))
    .query(async ({ input }) => {
      const supabase = createAdminSupabaseClient();

      const { data, error } = await supabase
        .from('blog_posts')
        .select(
          `
          id, slug, title, excerpt, cover_image_url, locale, published_at,
          blog_categories!blog_posts_category_id_fkey ( id, name, label_en ),
          profiles!blog_posts_author_id_fkey ( id, full_name, avatar_url )
        `,
        )
        .eq('status', 'published')
        .eq('category_id', input.categoryId)
        .neq('id', input.postId)
        .order('published_at', { ascending: false })
        .limit(3);

      if (error) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: error.message });

      return data ?? [];
    }),

  listCategories: publicProcedure.query(async () => {
    const supabase = createAdminSupabaseClient();
    const { data, error } = await supabase
      .from('blog_categories')
      .select('*')
      .order('label_en', { ascending: true });

    if (error) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: error.message });
    return data ?? [];
  }),

  // ── Admin ───────────────────────────────────────────────

  listAll: adminProcedure.input(blogFiltersSchema.optional()).query(async ({ input }) => {
    const { category, locale, status, search, limit = 20, offset = 0 } = input ?? {};
    const supabase = createAdminSupabaseClient();

    let query = supabase
      .from('blog_posts')
      .select(
        `
          id, slug, title, excerpt, cover_image_url, locale, status,
          published_at, created_at, updated_at,
          blog_categories!blog_posts_category_id_fkey ( id, name, label_en ),
          profiles!blog_posts_author_id_fkey ( id, full_name, avatar_url )
        `,
        { count: 'exact' },
      )
      .order('updated_at', { ascending: false });

    if (category) query = query.eq('category_id', category);
    if (locale) query = query.eq('locale', locale);
    if (status) query = query.eq('status', status);

    if (search) {
      query = query.textSearch('search_vector', search, {
        type: 'websearch',
        config: 'english',
      });
    }

    const { data, error, count } = await query.range(offset, offset + limit - 1);

    if (error) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: error.message });

    return {
      posts: data ?? [],
      total: count ?? 0,
      hasMore: (count ?? 0) > offset + limit,
    };
  }),

  getById: adminProcedure.input(z.object({ id: z.string().uuid() })).query(async ({ input }) => {
    const supabase = createAdminSupabaseClient();

    const { data, error } = await supabase
      .from('blog_posts')
      .select(
        `
          *,
          blog_categories!blog_posts_category_id_fkey ( id, name, label_en ),
          profiles!blog_posts_author_id_fkey ( id, full_name, avatar_url )
        `,
      )
      .eq('id', input.id)
      .single();

    if (error || !data) {
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Blog post not found' });
    }

    return data;
  }),

  create: adminProcedure.input(blogPostCreateSchema).mutation(async ({ input, ctx }) => {
    const supabase = createAdminSupabaseClient();

    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('clerk_user_id', ctx.userId)
      .single();

    if (!profile) {
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Author profile not found' });
    }

    let slug = slugify(input.title);

    // Ensure unique slug
    const { data: existing } = await supabase
      .from('blog_posts')
      .select('slug')
      .like('slug', `${slug}%`);

    if (existing && existing.length > 0) {
      slug = `${slug}-${existing.length}`;
    }

    const record = {
      ...input,
      slug,
      author_id: profile.id,
      cover_image_url: input.cover_image_url || null,
      published_at: input.status === 'published' ? new Date().toISOString() : null,
    };

    const { data, error } = await supabase.from('blog_posts').insert(record).select().single();

    if (error) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: error.message });

    return data;
  }),

  update: adminProcedure.input(blogPostUpdateSchema).mutation(async ({ input }) => {
    const supabase = createAdminSupabaseClient();
    const { id, ...updates } = input;

    // If publishing for the first time, set published_at
    if (updates.status === 'published') {
      const { data: current } = await supabase
        .from('blog_posts')
        .select('published_at')
        .eq('id', id)
        .single();

      if (current && !current.published_at) {
        (updates as Record<string, unknown>).published_at = new Date().toISOString();
      }
    }

    if (updates.cover_image_url === '') {
      (updates as Record<string, unknown>).cover_image_url = null;
    }

    const { data, error } = await supabase
      .from('blog_posts')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: error.message });

    return data;
  }),

  delete: adminProcedure.input(z.object({ id: z.string().uuid() })).mutation(async ({ input }) => {
    const supabase = createAdminSupabaseClient();

    const { error } = await supabase.from('blog_posts').delete().eq('id', input.id);

    if (error) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: error.message });

    return { success: true };
  }),

  createCategory: adminProcedure.input(blogCategoryCreateSchema).mutation(async ({ input }) => {
    const supabase = createAdminSupabaseClient();

    const { data, error } = await supabase.from('blog_categories').insert(input).select().single();

    if (error) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: error.message });

    return data;
  }),
});
