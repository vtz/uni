import { z } from 'zod';

// Step 1: Family
export const step1Schema = z.object({
  family_name: z.string().min(1, 'Family name is required').max(200),
  country_of_origin: z.string().max(100).optional(),
  primary_language: z.enum(['pt-BR', 'en', 'es']).default('en'),
  parent_full_name: z.string().min(1, 'Parent/guardian name is required').max(200),
  parent_relationship: z.enum(['mother', 'father', 'guardian', 'stepparent', 'other']),
  parent_email: z.string().email('Please enter a valid email'),
  parent_phone: z.string().max(20).optional(),
  parent_occupation: z.string().max(200).optional(),
  parent_education: z.string().max(100).optional(),
  parent_alma_mater: z.string().max(200).optional(),
});

// Step 2: Student basic info
export const step2Schema = z.object({
  student_full_name: z.string().min(1, 'Student name is required').max(200),
  high_school_name: z.string().min(1, 'High school name is required').max(200),
  high_school_city: z.string().max(100).optional(),
  high_school_state: z.string().max(50).optional(),
  high_school_country: z.string().max(50).default('US'),
  graduation_year: z.number({ error: 'Graduation year is required' }).int().min(2024).max(2035),
  citizenship: z.string().max(50).default('US'),
  is_international: z.boolean().default(false),
  is_first_generation: z.boolean().default(false),
});

// Course subject areas (academic core + elective)
export const courseSubjects = [
  'english',
  'math',
  'science',
  'social_studies',
  'foreign_language',
  'elective',
] as const;
export type CourseSubject = (typeof courseSubjects)[number];

// Course types that affect GPA weighting
export const courseTypes = ['regular', 'honors', 'ap', 'ib', 'aice', 'dual_enrollment'] as const;
export type CourseType = (typeof courseTypes)[number];

// Letter grades
export const letterGrades = ['A', 'B', 'C', 'D', 'F'] as const;
export type LetterGrade = (typeof letterGrades)[number];

// Year taken (grade level or planned)
export const yearsTaken = ['9', '10', '11', '12', 'planned'] as const;
export type YearTaken = (typeof yearsTaken)[number];

// Individual course schema
export const courseSchema = z.object({
  name: z.string().min(1, 'Course name is required').max(200),
  subject: z.enum(courseSubjects),
  type: z.enum(courseTypes),
  grade: z.enum(letterGrades),
  credits: z.number().min(0.5).max(1.0).default(1.0),
  year_taken: z.enum(yearsTaken),
});

export type CourseData = z.infer<typeof courseSchema>;

// Schema used by the transcript parser API response
export const parsedTranscriptSchema = z.object({
  courses: z.array(courseSchema),
  warnings: z.array(z.string()).default([]),
});

export type ParsedTranscript = z.infer<typeof parsedTranscriptSchema>;

// Step 3: Academic profile (courses + test scores)
// GPA is computed from courses, no longer manually entered
export const step3Schema = z.object({
  courses: z.array(courseSchema).default([]),
  class_rank: z.number().int().positive().optional(),
  class_size: z.number().int().positive().optional(),
  sat_total: z
    .number()
    .int()
    .min(400, 'SAT minimum is 400')
    .max(1600, 'SAT maximum is 1600')
    .optional(),
  sat_reading: z.number().int().min(200).max(800).optional(),
  sat_math: z.number().int().min(200).max(800).optional(),
  act_composite: z
    .number()
    .int()
    .min(1, 'ACT minimum is 1')
    .max(36, 'ACT maximum is 36')
    .optional(),
  toefl_score: z.number().int().min(0).max(120).optional(),
});

// All steps combined (for full validation)
export const allStepsSchema = z.object({
  step1: step1Schema,
  step2: step2Schema,
  step3: step3Schema,
});

export type Step1Data = z.infer<typeof step1Schema>;
export type Step2Data = z.infer<typeof step2Schema>;
export type Step3Data = z.infer<typeof step3Schema>;
export type AllStepsData = z.infer<typeof allStepsSchema>;
