-- Testimonials - social proof for the landing page
-- Migration: 00004_testimonials
-- Feature: behind feature flag, disabled by default

CREATE TYPE testimonial_author_role AS ENUM ('student', 'parent');

CREATE TABLE testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES profiles(id) ON DELETE SET NULL,

  author_name TEXT NOT NULL,
  author_role testimonial_author_role NOT NULL,
  author_avatar_url TEXT,
  university_name TEXT,
  graduation_year INTEGER,

  content TEXT NOT NULL CHECK (char_length(content) BETWEEN 10 AND 1000),
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),

  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INTEGER NOT NULL DEFAULT 0,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_testimonials_approved ON testimonials(is_approved, is_featured)
  WHERE is_approved = TRUE;
CREATE INDEX idx_testimonials_display_order ON testimonials(display_order ASC);

-- RLS
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;

-- Anyone can read approved testimonials (public landing page)
CREATE POLICY "Approved testimonials are viewable by everyone"
  ON testimonials FOR SELECT
  USING (is_approved = TRUE);

-- Authenticated users can submit their own
CREATE POLICY "Authenticated users can submit testimonials"
  ON testimonials FOR INSERT
  WITH CHECK (
    profile_id IN (
      SELECT id FROM profiles WHERE clerk_user_id = auth.uid()::text
    )
  );

-- Admins can do everything
CREATE POLICY "Admins can manage all testimonials"
  ON testimonials FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.clerk_user_id = auth.uid()::text
      AND profiles.role = 'admin'
    )
  );
