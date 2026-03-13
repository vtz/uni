import { z } from 'zod';

export const blogPostCreateSchema = z.object({
  title: z.string().min(1, 'Title is required').max(300),
  excerpt: z.string().max(500).optional(),
  content: z.string().min(1, 'Content is required'),
  cover_image_url: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  locale: z.enum(['en', 'pt-BR', 'es']),
  category_id: z.string().uuid('Select a category'),
  status: z.enum(['draft', 'published']),
  translation_group_id: z.string().uuid().optional(),
});

export const blogPostUpdateSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(300).optional(),
  excerpt: z.string().max(500).optional(),
  content: z.string().min(1).optional(),
  cover_image_url: z.string().url().optional().or(z.literal('')),
  locale: z.enum(['en', 'pt-BR', 'es']).optional(),
  category_id: z.string().uuid().optional(),
  status: z.enum(['draft', 'published']).optional(),
  translation_group_id: z.string().uuid().optional(),
});

export const blogFiltersSchema = z.object({
  category: z.string().uuid().optional(),
  locale: z.enum(['en', 'pt-BR', 'es']).optional(),
  status: z.enum(['draft', 'published']).optional(),
  search: z.string().optional(),
  limit: z.number().int().min(1).max(50).optional(),
  offset: z.number().int().min(0).optional(),
});

export const blogCategoryCreateSchema = z.object({
  name: z
    .string()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Use lowercase letters, numbers, and hyphens only'),
  label_en: z.string().min(1).max(200),
  label_pt_br: z.string().max(200).default(''),
  label_es: z.string().max(200).default(''),
});

export type BlogPostCreateInput = z.infer<typeof blogPostCreateSchema>;
export type BlogPostUpdateInput = z.infer<typeof blogPostUpdateSchema>;
export type BlogFiltersInput = z.infer<typeof blogFiltersSchema>;
export type BlogCategoryCreateInput = z.infer<typeof blogCategoryCreateSchema>;
