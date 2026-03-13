import { z } from 'zod';

export const testimonialCreateSchema = z.object({
  author_name: z.string().min(2).max(100),
  author_role: z.enum(['student', 'parent']),
  author_avatar_url: z.string().url().optional(),
  university_name: z.string().max(200).optional(),
  graduation_year: z.number().int().min(2000).max(2040).optional(),
  content: z.string().min(10).max(1000),
  rating: z.number().int().min(1).max(5).optional(),
});

export const testimonialUpdateSchema = z.object({
  id: z.string().uuid(),
  author_name: z.string().min(2).max(100).optional(),
  author_role: z.enum(['student', 'parent']).optional(),
  author_avatar_url: z.string().url().nullable().optional(),
  university_name: z.string().max(200).nullable().optional(),
  graduation_year: z.number().int().min(2000).max(2040).nullable().optional(),
  content: z.string().min(10).max(1000).optional(),
  rating: z.number().int().min(1).max(5).nullable().optional(),
  is_featured: z.boolean().optional(),
  is_approved: z.boolean().optional(),
  display_order: z.number().int().min(0).optional(),
});

export type TestimonialCreateInput = z.infer<typeof testimonialCreateSchema>;
export type TestimonialUpdateInput = z.infer<typeof testimonialUpdateSchema>;
