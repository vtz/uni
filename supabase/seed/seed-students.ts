/**
 * Seed script for mock student data.
 * Creates 7 profiles (1 admin + 3 students + 3 parents), 3 families, and 3 students.
 *
 * Run with: npx tsx supabase/seed/seed-students.ts
 *
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local
 *
 * All students are at Horizon High School (OCPS), Orlando, FL, junior year (class of 2027).
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

// ---------------------------------------------------------------------------
// Load .env.local
// ---------------------------------------------------------------------------
function loadEnv() {
  const envPath = path.resolve(__dirname, '../../.env.local');
  if (!fs.existsSync(envPath)) {
    console.warn('.env.local not found, relying on environment variables');
    return;
  }
  const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed
      .slice(eqIndex + 1)
      .trim()
      .replace(/^["']|["']$/g, '');
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnv();

// ---------------------------------------------------------------------------
// Data Definitions
// ---------------------------------------------------------------------------

const PROFILES = [
  // Admin
  {
    clerk_user_id: 'seed_clerk_admin',
    email: 'vtzein@gmail.com',
    full_name: 'Vinicius Zein',
    role: 'admin' as const,
    preferred_locale: 'pt-BR' as const,
    onboarding_completed: true,
    timezone: 'America/New_York',
  },
  // Students
  {
    clerk_user_id: 'seed_clerk_student_top',
    email: 'lucas.almeida@example.com',
    full_name: 'Lucas Almeida',
    role: 'student' as const,
    preferred_locale: 'pt-BR' as const,
    onboarding_completed: true,
    timezone: 'America/New_York',
  },
  {
    clerk_user_id: 'seed_clerk_student_median',
    email: 'emily.rodriguez@example.com',
    full_name: 'Emily Rodriguez',
    role: 'student' as const,
    preferred_locale: 'en' as const,
    onboarding_completed: true,
    timezone: 'America/New_York',
  },
  {
    clerk_user_id: 'seed_clerk_student_below',
    email: 'jake.thompson@example.com',
    full_name: 'Jake Thompson',
    role: 'student' as const,
    preferred_locale: 'en' as const,
    onboarding_completed: true,
    timezone: 'America/New_York',
  },
  // Parents
  {
    clerk_user_id: 'seed_clerk_parent_top',
    email: 'ana.almeida@example.com',
    full_name: 'Ana Almeida',
    role: 'parent' as const,
    preferred_locale: 'pt-BR' as const,
    onboarding_completed: true,
    timezone: 'America/New_York',
  },
  {
    clerk_user_id: 'seed_clerk_parent_median',
    email: 'maria.rodriguez@example.com',
    full_name: 'Maria Rodriguez',
    role: 'parent' as const,
    preferred_locale: 'en' as const,
    onboarding_completed: true,
    timezone: 'America/New_York',
  },
  {
    clerk_user_id: 'seed_clerk_parent_below',
    email: 'robert.thompson@example.com',
    full_name: 'Robert Thompson',
    role: 'parent' as const,
    preferred_locale: 'en' as const,
    onboarding_completed: true,
    timezone: 'America/New_York',
  },
];

// ---------------------------------------------------------------------------
// Families
// ---------------------------------------------------------------------------

const FAMILIES = [
  {
    name: 'Almeida Family',
    country_of_origin: 'Brazil',
    primary_language: 'pt-BR' as const,
    household_income_range: '100k-150k',
    special_circumstances: null,
    notes: null,
  },
  {
    name: 'Rodriguez Family',
    country_of_origin: 'Puerto Rico',
    primary_language: 'en' as const,
    household_income_range: '50k-100k',
    special_circumstances: 'first-generation',
    notes: 'First-generation college family. Both parents did not attend college.',
  },
  {
    name: 'Thompson Family',
    country_of_origin: null,
    primary_language: 'en' as const,
    household_income_range: '<50k',
    special_circumstances: null,
    notes: null,
  },
];

// ---------------------------------------------------------------------------
// Family Members (parents)
// ---------------------------------------------------------------------------

const FAMILY_MEMBERS = [
  {
    family_index: 0, // Almeida
    parent_clerk_id: 'seed_clerk_parent_top',
    full_name: 'Ana Almeida',
    relationship: 'mother',
    email: 'ana.almeida@example.com',
    phone: '+1 (407) 555-0101',
    occupation: 'Software Engineer',
    education_level: "Master's Degree",
    alma_mater: 'Universidade de Sao Paulo (USP)',
  },
  {
    family_index: 1, // Rodriguez
    parent_clerk_id: 'seed_clerk_parent_median',
    full_name: 'Maria Rodriguez',
    relationship: 'mother',
    email: 'maria.rodriguez@example.com',
    phone: '+1 (407) 555-0202',
    occupation: 'Administrative Assistant',
    education_level: 'High School Diploma',
    alma_mater: null,
  },
  {
    family_index: 2, // Thompson
    parent_clerk_id: 'seed_clerk_parent_below',
    full_name: 'Robert Thompson',
    relationship: 'father',
    email: 'robert.thompson@example.com',
    phone: '+1 (407) 555-0303',
    occupation: 'Warehouse Associate',
    education_level: 'High School Diploma',
    alma_mater: null,
  },
];

// ---------------------------------------------------------------------------
// Students
// ---------------------------------------------------------------------------

// Extracurriculars and honors for each student

const TOP_EXTRACURRICULARS = [
  {
    activity: 'Student Government',
    role: 'Vice President',
    years: 3,
    hours_per_week: 6,
    description:
      'Led school-wide initiatives including mental health awareness week and a food drive that collected 2,000+ items.',
  },
  {
    activity: 'Science Olympiad',
    role: 'Team Captain',
    years: 3,
    hours_per_week: 8,
    description:
      'Competed in 5 events per tournament. Led team practices and organized study sessions. State qualifier all 3 years.',
  },
  {
    activity: 'Debate Team (Public Forum)',
    role: 'Varsity Debater',
    years: 2,
    hours_per_week: 5,
    description: 'Qualified for state tournament in 10th grade. District champion in Public Forum.',
  },
  {
    activity: 'Robotics Club (FIRST Robotics)',
    role: 'President & Lead Programmer',
    years: 3,
    hours_per_week: 10,
    description:
      'Led programming subteam of 8 members. Built autonomous navigation systems. Regional semifinalists.',
  },
  {
    activity: 'Orlando Science Center',
    role: 'Youth Volunteer Educator',
    years: 2,
    hours_per_week: 4,
    description:
      'Facilitated hands-on science experiments for K-5 students. Logged 200+ volunteer hours.',
  },
  {
    activity: 'AICE Student Ambassador',
    role: 'Ambassador & Peer Mentor',
    years: 2,
    hours_per_week: 3,
    description: 'Mentored incoming AICE students. Organized Cambridge program orientation events.',
  },
];

const TOP_HONORS = [
  { name: 'National Merit Semifinalist', level: 'national' as const, year: 2025 },
  { name: 'AP Scholar with Distinction', level: 'national' as const, year: 2025 },
  {
    name: 'Science Olympiad State Competition - 2nd Place (Forensics)',
    level: 'state' as const,
    year: 2025,
  },
  {
    name: "Principal's Award for Academic Excellence",
    level: 'school' as const,
    year: 2025,
  },
  {
    name: "Principal's Award for Academic Excellence",
    level: 'school' as const,
    year: 2024,
  },
  {
    name: 'FIRST Robotics Regional Semifinalist',
    level: 'regional' as const,
    year: 2025,
  },
  {
    name: 'District Champion - Public Forum Debate',
    level: 'regional' as const,
    year: 2024,
  },
];

const MEDIAN_EXTRACURRICULARS = [
  {
    activity: 'Varsity Soccer',
    role: 'Starting Midfielder',
    years: 3,
    hours_per_week: 12,
    description:
      'Started since sophomore year. Team reached district semifinals. Selected for all-county honorable mention.',
  },
  {
    activity: 'Art Club',
    role: 'Member',
    years: 2,
    hours_per_week: 3,
    description:
      'Created pieces for school art show. Participated in district visual arts competition.',
  },
  {
    activity: 'Part-time Job (Publix)',
    role: 'Cashier / Customer Service',
    years: 1,
    hours_per_week: 15,
    description:
      'Work 15 hours/week during school year, 25+ during summer. Promoted to customer service role after 6 months.',
  },
];

const MEDIAN_HONORS = [
  {
    name: "Principal's Honor Roll (Fall Semester)",
    level: 'school' as const,
    year: 2024,
  },
  { name: 'Soccer Team MVP', level: 'school' as const, year: 2024 },
];

const BELOW_EXTRACURRICULARS = [
  {
    activity: 'JV Basketball',
    role: 'Reserve Guard',
    years: 1,
    hours_per_week: 8,
    description: 'Played one season of JV basketball in 10th grade.',
  },
  {
    activity: 'Gaming Club',
    role: 'Member',
    years: 2,
    hours_per_week: 3,
    description: 'Participated in school esports competitions (Rocket League, Valorant).',
  },
];

const BELOW_HONORS: { name: string; level: string; year: number }[] = [];

// Student records (will be linked to profiles and families after insert)
const STUDENTS = [
  {
    profile_clerk_id: 'seed_clerk_student_top',
    family_index: 0,
    high_school_name: 'Horizon High School',
    high_school_city: 'Orlando',
    high_school_state: 'FL',
    high_school_country: 'US',
    graduation_year: 2027,
    gpa_unweighted: 4.0,
    gpa_weighted: 4.82,
    class_rank: 5,
    class_size: 520,
    sat_total: 1520,
    sat_reading: 750,
    sat_math: 770,
    act_composite: null,
    act_english: null,
    act_math: null,
    act_reading: null,
    act_science: null,
    toefl_score: null,
    ielts_score: null,
    duolingo_score: null,
    bright_futures_eligible: true,
    bright_futures_tier: 'FAS',
    service_hours: 120,
    intended_major: 'Computer Science',
    alternate_majors: ['Computer Engineering', 'Data Science'],
    career_interests: ['Software Engineering', 'AI Research', 'Entrepreneurship'],
    geographic_preferences: ['Florida', 'Northeast US'],
    campus_size_preference: 'large',
    extracurriculars: TOP_EXTRACURRICULARS,
    honors_awards: TOP_HONORS,
    work_experience: [],
    citizenship: 'US',
    is_international: false,
    is_first_generation: false,
    has_legacy: false,
    legacy_details: null,
  },
  {
    profile_clerk_id: 'seed_clerk_student_median',
    family_index: 1,
    high_school_name: 'Horizon High School',
    high_school_city: 'Orlando',
    high_school_state: 'FL',
    high_school_country: 'US',
    graduation_year: 2027,
    gpa_unweighted: 3.2,
    gpa_weighted: 3.55,
    class_rank: 180,
    class_size: 520,
    sat_total: 1150,
    sat_reading: 580,
    sat_math: 570,
    act_composite: null,
    act_english: null,
    act_math: null,
    act_reading: null,
    act_science: null,
    toefl_score: null,
    ielts_score: null,
    duolingo_score: null,
    bright_futures_eligible: false,
    bright_futures_tier: null,
    service_hours: 75,
    intended_major: 'Business Administration',
    alternate_majors: ['Marketing', 'Hospitality Management'],
    career_interests: ['Marketing Manager', 'Event Planning', 'Small Business Owner'],
    geographic_preferences: ['Florida'],
    campus_size_preference: 'large',
    extracurriculars: MEDIAN_EXTRACURRICULARS,
    honors_awards: MEDIAN_HONORS,
    work_experience: [
      {
        employer: 'Publix Super Markets',
        role: 'Cashier / Customer Service',
        start_date: '2025-06',
        current: true,
        hours_per_week: 15,
        description: 'Promoted to customer service after 6 months.',
      },
    ],
    citizenship: 'US',
    is_international: false,
    is_first_generation: true,
    has_legacy: false,
    legacy_details: null,
  },
  {
    profile_clerk_id: 'seed_clerk_student_below',
    family_index: 2,
    high_school_name: 'Horizon High School',
    high_school_city: 'Orlando',
    high_school_state: 'FL',
    high_school_country: 'US',
    graduation_year: 2027,
    gpa_unweighted: 2.4,
    gpa_weighted: 2.4,
    class_rank: 410,
    class_size: 520,
    sat_total: 940,
    sat_reading: 480,
    sat_math: 460,
    act_composite: null,
    act_english: null,
    act_math: null,
    act_reading: null,
    act_science: null,
    toefl_score: null,
    ielts_score: null,
    duolingo_score: null,
    bright_futures_eligible: false,
    bright_futures_tier: null,
    service_hours: 15,
    intended_major: null,
    alternate_majors: [],
    career_interests: [],
    geographic_preferences: ['Florida'],
    campus_size_preference: 'medium',
    extracurriculars: BELOW_EXTRACURRICULARS,
    honors_awards: BELOW_HONORS,
    work_experience: [],
    citizenship: 'US',
    is_international: false,
    is_first_generation: false,
    has_legacy: false,
    legacy_details: null,
  },
];

// ---------------------------------------------------------------------------
// Seed Logic
// ---------------------------------------------------------------------------

async function seed() {
  const supabaseUrl = process.env['NEXT_PUBLIC_SUPABASE_URL'];
  const serviceRoleKey = process.env['SUPABASE_SERVICE_ROLE_KEY'];

  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);

  // -----------------------------------------------------------------------
  // 1. Upsert Profiles
  // -----------------------------------------------------------------------
  console.log('\n--- Upserting Profiles ---');
  const profileIdMap: Record<string, string> = {};

  for (const profile of PROFILES) {
    const { data, error } = await supabase
      .from('profiles')
      .upsert(profile, { onConflict: 'clerk_user_id' })
      .select('id, clerk_user_id')
      .single();

    if (error) {
      console.error(`  Error upserting profile ${profile.email}:`, error.message);
      continue;
    }

    profileIdMap[profile.clerk_user_id] = data.id;
    console.log(`  [ok] ${profile.role.padEnd(7)} ${profile.full_name} (${profile.email})`);
  }

  // -----------------------------------------------------------------------
  // 2. Upsert Families
  // -----------------------------------------------------------------------
  console.log('\n--- Upserting Families ---');
  const familyIds: string[] = [];

  for (const family of FAMILIES) {
    // Check if family already exists by name
    const { data: existing } = await supabase
      .from('families')
      .select('id')
      .eq('name', family.name)
      .maybeSingle();

    if (existing) {
      // Update existing
      const { error } = await supabase.from('families').update(family).eq('id', existing.id);

      if (error) {
        console.error(`  Error updating family ${family.name}:`, error.message);
        familyIds.push(existing.id);
        continue;
      }
      familyIds.push(existing.id);
      console.log(`  [ok] Updated: ${family.name}`);
    } else {
      // Insert new
      const { data, error } = await supabase.from('families').insert(family).select('id').single();

      if (error) {
        console.error(`  Error inserting family ${family.name}:`, error.message);
        familyIds.push('');
        continue;
      }
      familyIds.push(data.id);
      console.log(`  [ok] Created: ${family.name}`);
    }
  }

  // -----------------------------------------------------------------------
  // 3. Upsert Family Members
  // -----------------------------------------------------------------------
  console.log('\n--- Upserting Family Members ---');

  for (const member of FAMILY_MEMBERS) {
    const familyId = familyIds[member.family_index];
    if (!familyId) {
      console.error(`  Skipping ${member.full_name}: family not created`);
      continue;
    }

    const parentProfileId = profileIdMap[member.parent_clerk_id] ?? null;

    // Check if member already exists in this family
    const { data: existing } = await supabase
      .from('family_members')
      .select('id')
      .eq('family_id', familyId)
      .eq('email', member.email)
      .maybeSingle();

    const record = {
      family_id: familyId,
      profile_id: parentProfileId,
      full_name: member.full_name,
      relationship: member.relationship,
      email: member.email,
      phone: member.phone,
      occupation: member.occupation,
      education_level: member.education_level,
      alma_mater: member.alma_mater,
    };

    if (existing) {
      const { error } = await supabase.from('family_members').update(record).eq('id', existing.id);

      if (error) {
        console.error(`  Error updating ${member.full_name}:`, error.message);
      } else {
        console.log(`  [ok] Updated: ${member.full_name} (${member.relationship})`);
      }
    } else {
      const { error } = await supabase.from('family_members').insert(record);

      if (error) {
        console.error(`  Error inserting ${member.full_name}:`, error.message);
      } else {
        console.log(`  [ok] Created: ${member.full_name} (${member.relationship})`);
      }
    }
  }

  // -----------------------------------------------------------------------
  // 4. Upsert Students
  // -----------------------------------------------------------------------
  console.log('\n--- Upserting Students ---');

  for (const student of STUDENTS) {
    const profileId = profileIdMap[student.profile_clerk_id];
    if (!profileId) {
      console.error(`  Skipping student: profile not found for ${student.profile_clerk_id}`);
      continue;
    }

    const familyId = familyIds[student.family_index] || null;

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { profile_clerk_id, family_index, ...studentFields } = student;

    const record = {
      ...studentFields,
      profile_id: profileId,
      family_id: familyId,
      extracurriculars: JSON.stringify(student.extracurriculars),
      honors_awards: JSON.stringify(student.honors_awards),
      work_experience: JSON.stringify(student.work_experience),
    };

    // Check if student already exists for this profile
    const { data: existing } = await supabase
      .from('students')
      .select('id')
      .eq('profile_id', profileId)
      .maybeSingle();

    if (existing) {
      const { error } = await supabase.from('students').update(record).eq('id', existing.id);

      if (error) {
        console.error(`  Error updating student ${student.profile_clerk_id}:`, error.message);
      } else {
        console.log(
          `  [ok] Updated: ${student.high_school_name} - GPA ${student.gpa_unweighted}/${student.gpa_weighted} - SAT ${student.sat_total}`,
        );
      }
    } else {
      const { error } = await supabase.from('students').insert(record);

      if (error) {
        console.error(`  Error inserting student ${student.profile_clerk_id}:`, error.message);
      } else {
        console.log(
          `  [ok] Created: ${student.high_school_name} - GPA ${student.gpa_unweighted}/${student.gpa_weighted} - SAT ${student.sat_total}`,
        );
      }
    }
  }

  // -----------------------------------------------------------------------
  // Summary
  // -----------------------------------------------------------------------
  console.log('\n========================================');
  console.log('Seed complete!');
  console.log('========================================');
  console.log(`Profiles:        ${PROFILES.length}`);
  console.log(`Families:        ${FAMILIES.length}`);
  console.log(`Family Members:  ${FAMILY_MEMBERS.length}`);
  console.log(`Students:        ${STUDENTS.length}`);
  console.log('\nStudent summary:');
  for (const s of STUDENTS) {
    const profileName =
      PROFILES.find((p) => p.clerk_user_id === s.profile_clerk_id)?.full_name ?? '?';
    const bf = s.bright_futures_tier ?? 'N/A';
    console.log(
      `  ${profileName.padEnd(20)} GPA ${s.gpa_unweighted}/${s.gpa_weighted}  SAT ${s.sat_total}  BF: ${bf}  Major: ${s.intended_major ?? 'Undecided'}`,
    );
  }
  console.log('\nNote: Admin profile (vtzein@gmail.com) was seeded in Supabase.');
  console.log('To promote your actual Clerk account to admin, run:');
  console.log('  npm run promote:admin vtzein@gmail.com\n');
}

seed().catch((err) => {
  console.error('Unexpected error:', err);
  process.exit(1);
});
