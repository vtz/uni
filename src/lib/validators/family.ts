import { z } from 'zod';

export const familyMemberSchema = z.object({
  full_name: z.string().min(1).max(200),
  relationship: z.enum(['mother', 'father', 'guardian', 'stepparent', 'other']),
  email: z.string().email().optional(),
  phone: z.string().max(20).optional(),
  occupation: z.string().max(200).optional(),
  education_level: z.string().max(100).optional(),
  alma_mater: z.string().max(200).optional(),
});

export const familyProfileSchema = z.object({
  name: z.string().min(1).max(200),
  country_of_origin: z.string().max(100).optional(),
  primary_language: z.enum(['pt-BR', 'en', 'es']).default('en'),
  household_income_range: z.enum(['<50k', '50k-100k', '100k-150k', '150k+']).optional(),
  fafsa_efc: z.string().max(50).optional(),
  special_circumstances: z.string().max(1000).optional(),
  notes: z.string().max(2000).optional(),
  members: z.array(familyMemberSchema).min(1).max(10),
});

export type FamilyProfileInput = z.infer<typeof familyProfileSchema>;
