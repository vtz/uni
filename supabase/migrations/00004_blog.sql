-- UniConsult AI - Blog Feature
-- Migration: 00004_blog
-- Description: Blog system with categories, multilingual posts, and full-text search

-- ============================================================
-- BLOG CATEGORIES
-- ============================================================

CREATE TABLE blog_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  label_en TEXT NOT NULL,
  label_pt_br TEXT NOT NULL DEFAULT '',
  label_es TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed default categories
INSERT INTO blog_categories (name, label_en, label_pt_br, label_es) VALUES
  ('application-tips', 'Application Tips', 'Dicas de Aplicação', 'Consejos de Solicitud'),
  ('success-stories', 'Success Stories', 'Histórias de Sucesso', 'Historias de Éxito'),
  ('guides', 'Guides', 'Guias', 'Guías'),
  ('financial-aid', 'Financial Aid', 'Ajuda Financeira', 'Ayuda Financiera'),
  ('university-spotlight', 'University Spotlight', 'Destaque Universitário', 'Universidades Destacadas'),
  ('news', 'News & Updates', 'Notícias e Atualizações', 'Noticias y Actualizaciones');

-- ============================================================
-- BLOG POSTS
-- ============================================================

CREATE TABLE blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  cover_image_url TEXT,
  locale locale NOT NULL DEFAULT 'en',
  category_id UUID NOT NULL REFERENCES blog_categories(id) ON DELETE RESTRICT,
  author_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  translation_group_id UUID DEFAULT gen_random_uuid(),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_blog_posts_slug ON blog_posts(slug);
CREATE INDEX idx_blog_posts_locale ON blog_posts(locale);
CREATE INDEX idx_blog_posts_category ON blog_posts(category_id);
CREATE INDEX idx_blog_posts_status ON blog_posts(status);
CREATE INDEX idx_blog_posts_published ON blog_posts(published_at DESC) WHERE status = 'published';
CREATE INDEX idx_blog_posts_translation ON blog_posts(translation_group_id);

-- Full-text search index
ALTER TABLE blog_posts ADD COLUMN search_vector tsvector
  GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(excerpt, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(content, '')), 'C')
  ) STORED;

CREATE INDEX idx_blog_posts_search ON blog_posts USING GIN (search_vector);

-- Apply updated_at trigger
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON blog_posts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE blog_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

-- Categories: public read, admin write
CREATE POLICY "Blog categories are viewable by everyone"
  ON blog_categories FOR SELECT USING (true);

CREATE POLICY "Blog categories are editable by admins only"
  ON blog_categories FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.clerk_user_id = auth.uid()::text
      AND profiles.role = 'admin'
    )
  );

-- Posts: public read (published only), admin full access
CREATE POLICY "Published blog posts are viewable by everyone"
  ON blog_posts FOR SELECT
  USING (status = 'published');

CREATE POLICY "Admins can view all blog posts"
  ON blog_posts FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.clerk_user_id = auth.uid()::text
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can create blog posts"
  ON blog_posts FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.clerk_user_id = auth.uid()::text
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update blog posts"
  ON blog_posts FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.clerk_user_id = auth.uid()::text
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can delete blog posts"
  ON blog_posts FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.clerk_user_id = auth.uid()::text
      AND profiles.role = 'admin'
    )
  );
