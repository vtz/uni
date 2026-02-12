import { z } from 'zod';

// Step 4: Extracurricular activities
export const step4Schema = z.object({
  extracurriculars: z
    .array(
      z.object({
        activity: z.string().min(1, 'Activity name is required').max(200),
        role: z.string().min(1, 'Role is required').max(100),
        years: z.number().int().min(0).max(12),
        hours_per_week: z.number().min(0).max(168, 'Max 168 hours per week'),
        weeks_per_year: z.number().int().min(0).max(52, 'Max 52 weeks per year'),
        is_volunteer: z.boolean().default(false),
        description: z.string().max(500).optional(),
      }),
    )
    .max(10, 'Maximum 10 activities')
    .default([]),
});

// Step 5: Interests & Goals
export const step5Schema = z.object({
  intended_major: z.string().max(200).optional(),
  alternate_majors: z.array(z.string().max(200)).max(5).default([]),
  career_interests: z.array(z.string().max(200)).max(10).default([]),
  dream_schools: z.array(z.string().uuid()).max(13).default([]),
  campus_size_preference: z
    .enum(['small', 'medium', 'large', 'no_preference'])
    .default('no_preference'),
  geographic_preferences: z.array(z.string().max(100)).max(10).default([]),
  important_factors: z
    .array(
      z.enum([
        'academic_reputation',
        'research_opportunities',
        'campus_life',
        'location',
        'cost',
        'financial_aid',
        'diversity',
        'athletics',
        'greek_life',
        'study_abroad',
        'internships',
        'small_classes',
        'career_services',
      ]),
    )
    .default([]),
});

// Step 6: Financial Profile
export const step6Schema = z.object({
  household_income_range: z.enum(['<50k', '50k-100k', '100k-150k', '150k+']).optional(),
  has_florida_prepaid: z.boolean().default(false),
  florida_prepaid_plan: z.string().max(100).optional(),
  annual_budget: z.number().min(0).optional(),
  willing_to_take_loans: z.boolean().default(false),
  max_loan_amount: z.number().min(0).optional(),
  fafsa_filed: z.boolean().default(false),
  fafsa_efc: z.string().max(50).optional(),
  scholarship_interests: z
    .array(
      z.enum([
        'merit',
        'need_based',
        'athletic',
        'bright_futures',
        'community',
        'identity_based',
        'field_specific',
      ]),
    )
    .default([]),
  financial_notes: z.string().max(1000).optional(),
});

export type Step4Data = z.infer<typeof step4Schema>;
export type Step5Data = z.infer<typeof step5Schema>;
export type Step6Data = z.infer<typeof step6Schema>;
