import { z } from 'zod';

export const extracurricularSchema = z.object({
  activity: z.string().min(1).max(200),
  role: z.string().min(1).max(100),
  years: z.number().int().min(0).max(12),
  hours_per_week: z.number().min(0).max(168),
  description: z.string().max(500).optional(),
});

export const honorAwardSchema = z.object({
  name: z.string().min(1).max(200),
  level: z.enum(['school', 'regional', 'state', 'national', 'international']),
  year: z.number().int().min(2000).max(2030),
});

export const studentProfileSchema = z.object({
  high_school_name: z.string().min(1).max(200).optional(),
  high_school_city: z.string().max(100).optional(),
  high_school_state: z.string().max(50).optional(),
  high_school_country: z.string().max(50).default('US'),
  graduation_year: z.number().int().min(2020).max(2035).optional(),

  gpa_unweighted: z.number().min(0).max(4.0).optional(),
  gpa_weighted: z.number().min(0).max(5.0).optional(),
  class_rank: z.number().int().positive().optional(),
  class_size: z.number().int().positive().optional(),

  sat_total: z.number().int().min(400).max(1600).optional(),
  sat_reading: z.number().int().min(200).max(800).optional(),
  sat_math: z.number().int().min(200).max(800).optional(),
  act_composite: z.number().int().min(1).max(36).optional(),
  act_english: z.number().int().min(1).max(36).optional(),
  act_math: z.number().int().min(1).max(36).optional(),
  act_reading: z.number().int().min(1).max(36).optional(),
  act_science: z.number().int().min(1).max(36).optional(),
  toefl_score: z.number().int().min(0).max(120).optional(),
  ielts_score: z.number().min(0).max(9).optional(),
  duolingo_score: z.number().int().min(10).max(160).optional(),

  bright_futures_eligible: z.boolean().default(false),
  bright_futures_tier: z.enum(['FAS', 'FMS', 'GSV']).optional(),
  service_hours: z.number().int().min(0).default(0),

  intended_major: z.string().max(200).optional(),
  alternate_majors: z.array(z.string().max(200)).max(5).optional(),
  career_interests: z.array(z.string().max(200)).max(10).optional(),
  geographic_preferences: z.array(z.string().max(100)).max(10).optional(),
  campus_size_preference: z.enum(['small', 'medium', 'large']).optional(),

  extracurriculars: z.array(extracurricularSchema).max(20).default([]),
  honors_awards: z.array(honorAwardSchema).max(20).default([]),

  citizenship: z.string().max(50).default('US'),
  is_international: z.boolean().default(false),
  is_first_generation: z.boolean().default(false),
  has_legacy: z.boolean().default(false),
  legacy_details: z.string().max(500).optional(),
});

export type StudentProfileInput = z.infer<typeof studentProfileSchema>;
