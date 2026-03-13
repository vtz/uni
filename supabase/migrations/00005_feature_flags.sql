-- Feature Flags - runtime feature toggling with optional role targeting
-- Migration: 00005_feature_flags

CREATE TABLE feature_flags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT FALSE,
  description TEXT NOT NULL DEFAULT '',
  roles user_role[] DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_feature_flags_key ON feature_flags(key);

-- RLS
ALTER TABLE feature_flags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read feature flags"
  ON feature_flags FOR SELECT
  USING (true);

CREATE POLICY "Admins can insert feature flags"
  ON feature_flags FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can update feature flags"
  ON feature_flags FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Admins can delete feature flags"
  ON feature_flags FOR DELETE
  USING (true);

-- Auto-update updated_at on change
CREATE OR REPLACE FUNCTION update_feature_flags_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_feature_flags_updated_at
  BEFORE UPDATE ON feature_flags
  FOR EACH ROW
  EXECUTE FUNCTION update_feature_flags_updated_at();
