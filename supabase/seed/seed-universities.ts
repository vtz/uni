/**
 * Seed script for Florida universities.
 * Run with: npx tsx supabase/seed/seed-universities.ts
 *
 * Requires SUPABASE_SERVICE_ROLE_KEY and NEXT_PUBLIC_SUPABASE_URL in .env.local
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

interface UniversityData {
  name: string;
  short_name?: string;
  city?: string;
  type?: string;
  acceptance_rate?: number;
  avg_gpa?: number;
  sat_range?: { low: number; high: number };
  act_range?: { low: number; high: number };
  tuition_in_state?: number;
  tuition_out_state?: number;
  room_board?: number;
  top_programs?: string[];
  total_enrollment?: number;
  website?: string;
  application_platform?: string;
  essay_prompts?: Array<{
    prompt: string;
    word_limit: number;
    required: boolean;
  }>;
  institutional_values?: string[];
  admission_tips?: string;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function seed() {
  const supabaseUrl = process.env['NEXT_PUBLIC_SUPABASE_URL'];
  const serviceRoleKey = process.env['SUPABASE_SERVICE_ROLE_KEY'];

  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);

  // Load university data from JSON
  const dataPath = path.resolve(__dirname, '../../data/florida-universities.json');

  if (!fs.existsSync(dataPath)) {
    console.error(`Data file not found: ${dataPath}`);
    process.exit(1);
  }

  const rawData = JSON.parse(fs.readFileSync(dataPath, 'utf-8')) as UniversityData[];
  console.log(`Found ${rawData.length} universities to seed`);

  for (const uni of rawData) {
    const record = {
      name: uni.name,
      slug: slugify(uni.name),
      short_name: uni.short_name ?? null,
      state: 'FL',
      city: uni.city ?? null,
      type: uni.type ?? 'public',
      acceptance_rate: uni.acceptance_rate ?? null,
      avg_gpa: uni.avg_gpa ?? null,
      sat_range_low: uni.sat_range?.low ?? null,
      sat_range_high: uni.sat_range?.high ?? null,
      act_range_low: uni.act_range?.low ?? null,
      act_range_high: uni.act_range?.high ?? null,
      tuition_in_state: uni.tuition_in_state ?? null,
      tuition_out_state: uni.tuition_out_state ?? null,
      room_board: uni.room_board ?? null,
      top_programs: uni.top_programs ?? null,
      total_enrollment: uni.total_enrollment ?? null,
      website: uni.website ?? null,
      application_platform: uni.application_platform ?? null,
      essay_prompts: (uni.essay_prompts ?? []).map((p) => ({
        ...p,
        year: '2025-2026',
      })),
      institutional_values: uni.institutional_values ?? null,
      admission_tips: uni.admission_tips ?? null,
      is_active: true,
    };

    const { error } = await supabase.from('universities').upsert(record, { onConflict: 'slug' });

    if (error) {
      console.error(`Error seeding ${uni.name}:`, error.message);
    } else {
      console.log(`✓ ${uni.name}`);
    }
  }

  console.log('Seed complete!');
}

seed().catch(console.error);
