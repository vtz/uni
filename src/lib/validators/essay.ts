import { z } from 'zod';

export const essayCreateSchema = z.object({
  college_list_id: z.string().uuid().optional(),
  university_id: z.string().uuid().optional(),
  title: z.string().min(1).max(300),
  prompt: z.string().max(2000).optional(),
  essay_type: z
    .enum(['personal_statement', 'supplemental', 'short_answer', 'additional_info'])
    .default('supplemental'),
  word_limit: z.number().int().positive().max(5000).optional(),
});

export const essayUpdateSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(300).optional(),
  status: z.enum(['not_started', 'outline', 'draft', 'review', 'final']).optional(),
  current_content: z.string().max(50000).optional(),
  word_count: z.number().int().min(0).optional(),
});

export type EssayCreateInput = z.infer<typeof essayCreateSchema>;
export type EssayUpdateInput = z.infer<typeof essayUpdateSchema>;
