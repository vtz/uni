'use client';

import { use } from 'react';
import { trpc } from '@/lib/trpc/client';
import { Calendar, User, Globe, ArrowLeft, Newspaper } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const LOCALE_LABELS: Record<string, string> = {
  en: 'English',
  'pt-BR': 'Português',
  es: 'Español',
};

function getCategoryLabel(
  category: { label_en: string; label_pt_br: string; label_es: string } | null,
): string {
  if (!category) return '';
  return category.label_en;
}

function formatDate(dateStr: string | null) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

interface BlogCategory {
  id: string;
  name: string;
  label_en: string;
  label_pt_br: string;
  label_es: string;
}

interface BlogAuthor {
  id: string;
  full_name: string;
  avatar_url: string | null;
}

export default function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { data: post, isLoading, error } = trpc.blog.getBySlug.useQuery({ slug });

  const category = post?.blog_categories as unknown as BlogCategory | null;
  const categoryId = category?.id;

  const { data: relatedPosts } = trpc.blog.getRelated.useQuery(
    { postId: post?.id ?? '', categoryId: categoryId ?? '' },
    { enabled: !!post?.id && !!categoryId },
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-muted/30">
        <div className="mx-auto max-w-3xl px-6 py-12">
          <div className="animate-pulse space-y-6">
            <div className="h-6 w-32 rounded bg-muted" />
            <div className="h-64 rounded-xl bg-muted" />
            <div className="h-10 w-3/4 rounded bg-muted" />
            <div className="space-y-3">
              <div className="h-4 w-full rounded bg-muted" />
              <div className="h-4 w-full rounded bg-muted" />
              <div className="h-4 w-2/3 rounded bg-muted" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-muted/30">
        <div className="mx-auto max-w-3xl px-6 py-24 text-center">
          <Newspaper className="mx-auto h-12 w-12 text-muted-foreground/40" />
          <h1 className="mt-4 text-2xl font-bold">Article not found</h1>
          <p className="mt-2 text-muted-foreground">
            This article may have been removed or doesn&apos;t exist.
          </p>
          <Link
            href="/blog"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Blog
          </Link>
        </div>
      </div>
    );
  }

  const postCategory = post.blog_categories as unknown as BlogCategory | null;
  const author = post.profiles as unknown as BlogAuthor | null;

  return (
    <div className="min-h-screen bg-muted/30">
      <article>
        {/* Header */}
        <header className="border-b bg-background">
          <div className="mx-auto max-w-3xl px-6 py-8">
            <Link
              href="/blog"
              className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Blog
            </Link>

            <div className="mb-4 flex flex-wrap items-center gap-2">
              {postCategory && (
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  {getCategoryLabel(postCategory)}
                </span>
              )}
              <span className="rounded-full border px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                {LOCALE_LABELS[post.locale] ?? post.locale}
              </span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{post.title}</h1>

            {post.excerpt && <p className="mt-4 text-lg text-muted-foreground">{post.excerpt}</p>}

            <div className="mt-6 flex items-center gap-4">
              <div className="flex items-center gap-2">
                {author?.avatar_url ? (
                  <Image
                    src={author.avatar_url}
                    alt={author.full_name}
                    width={32}
                    height={32}
                    className="rounded-full"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                    <User className="h-4 w-4 text-primary" />
                  </div>
                )}
                <span className="text-sm font-medium">{author?.full_name ?? 'Author'}</span>
              </div>
              <span className="h-4 w-px bg-border" />
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(post.published_at)}
              </div>
            </div>

            {/* Translation links */}
            {post.translations && post.translations.length > 0 && (
              <div className="mt-4 flex items-center gap-2 rounded-lg border bg-muted/50 px-4 py-2.5">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Also available in:</span>
                {post.translations.map((t) => (
                  <Link
                    key={t.slug}
                    href={`/blog/${t.slug}`}
                    className="rounded-md border bg-background px-2.5 py-0.5 text-xs font-medium transition-colors hover:bg-accent"
                  >
                    {LOCALE_LABELS[t.locale] ?? t.locale}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </header>

        {/* Cover image */}
        {post.cover_image_url && (
          <div className="mx-auto max-w-4xl px-6 pt-8">
            <div className="relative aspect-[2/1] overflow-hidden rounded-xl">
              <Image
                src={post.cover_image_url}
                alt={post.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 896px"
                priority
              />
            </div>
          </div>
        )}

        {/* Content */}
        <div className="mx-auto max-w-3xl px-6 py-8">
          <div className="prose prose-lg max-w-none dark:prose-invert prose-headings:font-bold prose-a:text-primary prose-img:rounded-xl">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
          </div>
        </div>
      </article>

      {/* Related posts */}
      {relatedPosts && relatedPosts.length > 0 && (
        <section className="border-t bg-background py-12">
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="mb-6 text-xl font-bold">Related Articles</h2>
            <div className="grid gap-6 sm:grid-cols-3">
              {relatedPosts.map((related) => (
                <Link
                  key={related.id}
                  href={`/blog/${related.slug}`}
                  className="group overflow-hidden rounded-xl border bg-card shadow-sm transition-all hover:shadow-md"
                >
                  {related.cover_image_url ? (
                    <div className="relative h-40 overflow-hidden bg-muted">
                      <Image
                        src={related.cover_image_url}
                        alt={related.title}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        sizes="(max-width: 640px) 100vw, 33vw"
                      />
                    </div>
                  ) : (
                    <div className="flex h-40 items-center justify-center bg-gradient-to-br from-primary/5 to-accent/5">
                      <Newspaper className="h-10 w-10 text-muted-foreground/30" />
                    </div>
                  )}
                  <div className="p-4">
                    <h3 className="line-clamp-2 font-semibold transition-colors group-hover:text-primary">
                      {related.title}
                    </h3>
                    {related.excerpt && (
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                        {related.excerpt}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-muted-foreground">
                      {formatDate(related.published_at)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
