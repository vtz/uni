-- Readiness Snapshots - tracks daily ARI (Admissions Readiness Index) scores
-- Migration: 00003_readiness_snapshots

CREATE TABLE readiness_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  overall_score INTEGER NOT NULL CHECK (overall_score BETWEEN 0 AND 100),
  academic_score INTEGER NOT NULL CHECK (academic_score BETWEEN 0 AND 25),
  activities_score INTEGER NOT NULL CHECK (activities_score BETWEEN 0 AND 25),
  progress_score INTEGER NOT NULL CHECK (progress_score BETWEEN 0 AND 25),
  financial_score INTEGER NOT NULL CHECK (financial_score BETWEEN 0 AND 25),
  breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
  snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(student_id, snapshot_date)
);

CREATE INDEX idx_readiness_snapshots_student ON readiness_snapshots(student_id);
CREATE INDEX idx_readiness_snapshots_date ON readiness_snapshots(student_id, snapshot_date DESC);

-- RLS
ALTER TABLE readiness_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own readiness snapshots"
  ON readiness_snapshots FOR SELECT
  USING (student_id IN (
    SELECT s.id FROM students s
    JOIN profiles p ON s.profile_id = p.id
    WHERE p.clerk_user_id = auth.uid()::text
  ));

CREATE POLICY "System can insert readiness snapshots"
  ON readiness_snapshots FOR INSERT
  WITH CHECK (true);
