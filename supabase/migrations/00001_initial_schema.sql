-- UniConsult AI - Initial Database Schema
-- Migration: 00001_initial_schema
-- Description: Core tables for users, families, students, universities, and applications

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "vector";  -- pgvector for RAG embeddings

-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE user_role AS ENUM ('student', 'parent', 'admin');
CREATE TYPE application_status AS ENUM (
  'not_started', 'researching', 'preparing', 'essays_drafting',
  'essays_review', 'submitted', 'interview_scheduled',
  'decision_pending', 'accepted', 'waitlisted', 'denied', 'enrolled'
);
CREATE TYPE financial_aid_type AS ENUM (
  'merit_scholarship', 'need_based', 'athletic', 'bright_futures',
  'federal_aid', 'state_aid', 'private_scholarship', 'other'
);
CREATE TYPE essay_status AS ENUM ('not_started', 'outline', 'draft', 'review', 'final');
CREATE TYPE task_priority AS ENUM ('low', 'medium', 'high', 'urgent');
CREATE TYPE task_status AS ENUM ('pending', 'in_progress', 'completed', 'skipped');
CREATE TYPE locale AS ENUM ('pt-BR', 'en', 'es');

-- ============================================================
-- PROFILES (linked to Clerk auth)
-- ============================================================

CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clerk_user_id TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  preferred_locale locale NOT NULL DEFAULT 'en',
  role user_role NOT NULL DEFAULT 'student',
  avatar_url TEXT,
  phone TEXT,
  timezone TEXT DEFAULT 'America/New_York',
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_profiles_clerk ON profiles(clerk_user_id);

-- ============================================================
-- FAMILIES
-- ============================================================

CREATE TABLE families (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  primary_contact_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  country_of_origin TEXT,
  primary_language locale NOT NULL DEFAULT 'en',
  household_income_range TEXT,  -- e.g. '<50k', '50k-100k', '100k-150k', '150k+'
  fafsa_efc TEXT,               -- Expected Family Contribution
  special_circumstances TEXT,   -- e.g. first-generation, legacy, international
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- FAMILY MEMBERS (parents/guardians)
-- ============================================================

CREATE TABLE family_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  profile_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  relationship TEXT NOT NULL,  -- 'mother', 'father', 'guardian', 'stepparent'
  email TEXT,
  phone TEXT,
  occupation TEXT,
  education_level TEXT,
  alma_mater TEXT,             -- For legacy considerations
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_family_members_family ON family_members(family_id);

-- ============================================================
-- STUDENTS
-- ============================================================

CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  family_id UUID REFERENCES families(id) ON DELETE SET NULL,
  
  -- Academic Profile
  high_school_name TEXT,
  high_school_city TEXT,
  high_school_state TEXT,
  high_school_country TEXT DEFAULT 'US',
  graduation_year INTEGER,
  gpa_unweighted NUMERIC(4,2),
  gpa_weighted NUMERIC(4,2),
  class_rank INTEGER,
  class_size INTEGER,
  
  -- Test Scores
  sat_total INTEGER,
  sat_reading INTEGER,
  sat_math INTEGER,
  act_composite INTEGER,
  act_english INTEGER,
  act_math INTEGER,
  act_reading INTEGER,
  act_science INTEGER,
  toefl_score INTEGER,
  ielts_score NUMERIC(2,1),
  duolingo_score INTEGER,
  
  -- Bright Futures (Florida-specific)
  bright_futures_eligible BOOLEAN DEFAULT FALSE,
  bright_futures_tier TEXT,  -- 'FAS', 'FMS', 'GSV'
  service_hours INTEGER DEFAULT 0,
  
  -- Interests & Goals
  intended_major TEXT,
  alternate_majors TEXT[],
  career_interests TEXT[],
  geographic_preferences TEXT[],
  campus_size_preference TEXT,  -- 'small', 'medium', 'large'
  
  -- Extracurriculars (stored as JSONB for flexibility)
  extracurriculars JSONB DEFAULT '[]'::jsonb,
  -- Format: [{ "activity": "...", "role": "...", "years": 2, "hours_per_week": 5, "description": "..." }]
  
  honors_awards JSONB DEFAULT '[]'::jsonb,
  -- Format: [{ "name": "...", "level": "school|regional|state|national|international", "year": 2024 }]
  
  work_experience JSONB DEFAULT '[]'::jsonb,
  
  -- Personal
  citizenship TEXT DEFAULT 'US',
  is_international BOOLEAN DEFAULT FALSE,
  is_first_generation BOOLEAN DEFAULT FALSE,
  has_legacy BOOLEAN DEFAULT FALSE,
  legacy_details TEXT,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_students_profile ON students(profile_id);
CREATE INDEX idx_students_family ON students(family_id);
CREATE INDEX idx_students_grad_year ON students(graduation_year);

-- ============================================================
-- UNIVERSITIES
-- ============================================================

CREATE TABLE universities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  short_name TEXT,
  state TEXT NOT NULL DEFAULT 'FL',
  city TEXT,
  type TEXT NOT NULL DEFAULT 'public',  -- 'public', 'private'
  
  -- Admissions
  acceptance_rate NUMERIC(5,2),
  avg_gpa NUMERIC(4,2),
  sat_range_low INTEGER,
  sat_range_high INTEGER,
  act_range_low INTEGER,
  act_range_high INTEGER,
  application_deadline_ea DATE,     -- Early Action
  application_deadline_ed DATE,     -- Early Decision
  application_deadline_rd DATE,     -- Regular Decision
  application_fee NUMERIC(6,2),
  application_platform TEXT,        -- 'Common App', 'Coalition', 'Direct'
  
  -- Costs
  tuition_in_state NUMERIC(10,2),
  tuition_out_state NUMERIC(10,2),
  room_board NUMERIC(10,2),
  avg_financial_aid NUMERIC(10,2),
  avg_merit_scholarship NUMERIC(10,2),
  
  -- Academics
  top_programs TEXT[],
  total_enrollment INTEGER,
  student_faculty_ratio TEXT,
  
  -- Essay prompts (JSONB for versioned prompts)
  essay_prompts JSONB DEFAULT '[]'::jsonb,
  -- Format: [{ "prompt": "...", "word_limit": 250, "required": true, "year": "2025-2026" }]
  
  -- Institutional values for AI alignment
  institutional_values TEXT[],
  admission_tips TEXT,
  
  -- Metadata
  website TEXT,
  logo_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  data_source TEXT,
  last_data_update TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_universities_slug ON universities(slug);
CREATE INDEX idx_universities_state ON universities(state);

-- ============================================================
-- COLLEGE LIST (student's target schools)
-- ============================================================

CREATE TABLE college_list (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  university_id UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE,
  category TEXT NOT NULL DEFAULT 'target',  -- 'safety', 'target', 'reach'
  interest_level INTEGER DEFAULT 5 CHECK (interest_level BETWEEN 1 AND 10),
  application_status application_status NOT NULL DEFAULT 'not_started',
  applied_at TIMESTAMPTZ,
  decision_received_at TIMESTAMPTZ,
  financial_aid_offered NUMERIC(10,2),
  scholarship_offered NUMERIC(10,2),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(student_id, university_id)
);

CREATE INDEX idx_college_list_student ON college_list(student_id);

-- ============================================================
-- ESSAYS
-- ============================================================

CREATE TABLE essays (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  college_list_id UUID REFERENCES college_list(id) ON DELETE SET NULL,
  university_id UUID REFERENCES universities(id) ON DELETE SET NULL,
  
  title TEXT NOT NULL,
  prompt TEXT,
  essay_type TEXT NOT NULL DEFAULT 'supplemental',  -- 'personal_statement', 'supplemental', 'short_answer', 'additional_info'
  status essay_status NOT NULL DEFAULT 'not_started',
  
  -- Content versioning
  current_content TEXT,
  word_count INTEGER DEFAULT 0,
  word_limit INTEGER,
  
  -- AI feedback
  ai_feedback JSONB DEFAULT '[]'::jsonb,
  -- Format: [{ "timestamp": "...", "feedback": "...", "score": 8, "areas": ["specificity", "voice"] }]
  
  revision_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_essays_student ON essays(student_id);
CREATE INDEX idx_essays_college ON essays(college_list_id);

-- ============================================================
-- TIMELINE / TASKS
-- ============================================================

CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  university_id UUID REFERENCES universities(id) ON DELETE SET NULL,
  
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,  -- 'application', 'essay', 'test_prep', 'financial_aid', 'lor', 'visit', 'other'
  priority task_priority NOT NULL DEFAULT 'medium',
  status task_status NOT NULL DEFAULT 'pending',
  
  due_date DATE,
  completed_at TIMESTAMPTZ,
  
  -- Recurrence
  is_recurring BOOLEAN DEFAULT FALSE,
  recurrence_rule TEXT,  -- iCal RRULE format
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_tasks_student ON tasks(student_id);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_tasks_status ON tasks(status);

-- ============================================================
-- AI CHAT / CONVERSATIONS
-- ============================================================

CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  title TEXT,
  agent_type TEXT NOT NULL DEFAULT 'general',  -- 'general', 'essay', 'strategy', 'financial', 'timeline'
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  message_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_conversations_student ON conversations(student_id);

CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system', 'tool')),
  content TEXT NOT NULL,
  
  -- AI metadata
  model TEXT,
  tokens_used INTEGER,
  latency_ms INTEGER,
  tool_calls JSONB,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_messages_conversation ON messages(conversation_id);
CREATE INDEX idx_messages_created ON messages(created_at);

-- ============================================================
-- DOCUMENT EMBEDDINGS (for RAG)
-- ============================================================

CREATE TABLE document_embeddings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  source_type TEXT NOT NULL,  -- 'university_guide', 'glossary', 'essay_example', 'faq'
  source_id TEXT,             -- Reference to the original document/section
  content TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  embedding vector(1536),     -- OpenAI ada-002 dimension
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_embeddings_source ON document_embeddings(source_type);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT,
  type TEXT NOT NULL DEFAULT 'info',  -- 'info', 'deadline', 'action_required', 'celebration'
  link TEXT,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_profile ON notifications(profile_id);
CREATE INDEX idx_notifications_unread ON notifications(profile_id, is_read) WHERE NOT is_read;

-- ============================================================
-- FINANCIAL AID TRACKING
-- ============================================================

CREATE TABLE financial_aid (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  university_id UUID REFERENCES universities(id) ON DELETE SET NULL,
  aid_type financial_aid_type NOT NULL,
  name TEXT NOT NULL,
  amount NUMERIC(10,2),
  is_renewable BOOLEAN DEFAULT FALSE,
  renewal_requirements TEXT,
  application_deadline DATE,
  status TEXT DEFAULT 'researching',  -- 'researching', 'applied', 'awarded', 'declined'
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_financial_aid_student ON financial_aid(student_id);

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to all tables with updated_at
DO $$
DECLARE
  t TEXT;
BEGIN
  FOR t IN
    SELECT table_name FROM information_schema.columns
    WHERE column_name = 'updated_at'
    AND table_schema = 'public'
  LOOP
    EXECUTE format(
      'CREATE TRIGGER set_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION update_updated_at()',
      t
    );
  END LOOP;
END;
$$;

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Enable RLS on all user-facing tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE families ENABLE ROW LEVEL SECURITY;
ALTER TABLE family_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE college_list ENABLE ROW LEVEL SECURITY;
ALTER TABLE essays ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_aid ENABLE ROW LEVEL SECURITY;

-- Universities are public (read-only for everyone)
ALTER TABLE universities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Universities are viewable by everyone"
  ON universities FOR SELECT USING (true);
CREATE POLICY "Universities are editable by admins only"
  ON universities FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.clerk_user_id = auth.uid()::text
      AND profiles.role = 'admin'
    )
  );

-- Profiles: users can read/update their own
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (clerk_user_id = auth.uid()::text);
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (clerk_user_id = auth.uid()::text);

-- Students: own data only
CREATE POLICY "Students can view own data"
  ON students FOR SELECT
  USING (profile_id IN (
    SELECT id FROM profiles WHERE clerk_user_id = auth.uid()::text
  ));
CREATE POLICY "Students can modify own data"
  ON students FOR ALL
  USING (profile_id IN (
    SELECT id FROM profiles WHERE clerk_user_id = auth.uid()::text
  ));

-- Family-scoped access for parents
CREATE POLICY "Family members can view family data"
  ON families FOR SELECT
  USING (id IN (
    SELECT family_id FROM family_members fm
    JOIN profiles p ON fm.profile_id = p.id
    WHERE p.clerk_user_id = auth.uid()::text
  ));

-- Notifications: own only
CREATE POLICY "Users see own notifications"
  ON notifications FOR ALL
  USING (profile_id IN (
    SELECT id FROM profiles WHERE clerk_user_id = auth.uid()::text
  ));

-- Document embeddings are readable by authenticated users
ALTER TABLE document_embeddings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Embeddings are readable by authenticated users"
  ON document_embeddings FOR SELECT
  USING (auth.role() = 'authenticated');
