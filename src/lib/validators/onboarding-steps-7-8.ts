import { z } from 'zod';

// Step 7: University Preferences
export const step7Schema = z.object({
  preferred_university_type: z.array(z.enum(['public', 'private'])).default([]),
  preferred_setting: z
    .enum(['urban', 'suburban', 'rural', 'no_preference'])
    .default('no_preference'),
  max_distance_from_home: z.enum(['in_state', '500mi', '1000mi', 'anywhere']).default('in_state'),
  admission_round: z
    .enum(['early_action', 'early_decision', 'regular', 'rolling', 'undecided'])
    .default('undecided'),
  housing_preference: z
    .enum(['on_campus', 'off_campus', 'commuter', 'no_preference'])
    .default('no_preference'),
});

// Step 8: Special Context
export const step8Schema = z.object({
  has_legacy: z.boolean().default(false),
  legacy_details: z.string().max(500).optional(),
  has_disability: z.boolean().default(false),
  disability_accommodations: z.string().max(500).optional(),
  has_athletic_recruitment: z.boolean().default(false),
  sport_details: z.string().max(500).optional(),
  additional_context: z.string().max(2000).optional(),
  how_did_you_hear: z.string().max(200).optional(),
});

export type Step7Data = z.infer<typeof step7Schema>;
export type Step8Data = z.infer<typeof step8Schema>;
