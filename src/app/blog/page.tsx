'use client';

import { useState, useMemo } from 'react';
import { trpc } from '@/lib/trpc/client';
import { Search, Newspaper, Calendar, User, ArrowRight, Globe } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import Image from 'next/image';

const LOCALE_LABELS: Record<string, string> = {
  en: 'English',
  'pt-BR': 'Português',
  es: 'Español',
};

function getCategoryLabel(
  category: { label_en: string; label_pt_br: string; label_es: string } | null,
  locale?: string,
): string {
  if (!category) return '';
  if (locale === 'pt-BR') return category.label_pt_br || category.label_en;
  if (locale === 'es') return category.label_es || category.label_en;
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

export default function BlogPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedLocale, setSelectedLocale] = useState<string | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const { data: categories } = trpc.blog.listCategories.useQuery();

  const { data, isLoading } = trpc.blog.list.useQuery({
    category: selectedCategory ?? undefined,
    locale: (selectedLocale as 'en' | 'pt-BR' | 'es') ?? undefined,
    search: debouncedSearch || undefined,
    limit: 12,
    offset: 0,
  });

  const posts = data?.posts ?? [];

  // Debounce search
  const searchTimeout = useMemo(() => {
    return (value: string) => {
      const id = setTimeout(() => setDebouncedSearch(value), 300);
      return () => clearTimeout(id);
    };
  }, []);

  function handleSearch(value: string) {
    setSearchQuery(value);
    searchTimeout(value);
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto max-w-6xl px-6 py-8">
          <Link
            href="/"
            className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            &larr; Back to home
          </Link>
          <div className="flex items-center gap-3">
            <Newspaper className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold">Blog</h1>
              <p className="mt-1 text-muted-foreground">
                Tips, guides, and success stories for your university admissions journey
              </p>
            </div>
          </div>

          <div className="relative mt-6">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              onClick={() => setSelectedCategory(null)}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                !selectedCategory
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'hover:bg-accent',
              )}
            >
              All
            </button>
            {categories?.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id === selectedCategory ? null : cat.id)}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                  selectedCategory === cat.id
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'hover:bg-accent',
                )}
              >
                {getCategoryLabel(cat)}
              </button>
            ))}

            <span className="mx-2 h-4 w-px bg-border" />

            <div className="flex items-center gap-1">
              <Globe className="h-3.5 w-3.5 text-muted-foreground" />
              <button
                onClick={() => setSelectedLocale(null)}
                className={cn(
                  'rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
                  !selectedLocale
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'hover:bg-accent',
                )}
              >
                All
              </button>
              {Object.entries(LOCALE_LABELS).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setSelectedLocale(key === selectedLocale ? null : key)}
                  className={cn(
                    'rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
                    selectedLocale === key
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'hover:bg-accent',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse rounded-xl border bg-card shadow-sm">
                <div className="h-48 rounded-t-xl bg-muted" />
                <div className="space-y-3 p-5">
                  <div className="h-4 w-20 rounded bg-muted" />
                  <div className="h-5 w-3/4 rounded bg-muted" />
                  <div className="h-4 w-full rounded bg-muted" />
                  <div className="h-4 w-1/2 rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="py-16 text-center">
            <Newspaper className="mx-auto h-12 w-12 text-muted-foreground/40" />
            <h3 className="mt-4 text-lg font-semibold">No articles found</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {debouncedSearch
                ? 'Try a different search query.'
                : 'Check back soon for new content.'}
            </p>
          </div>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group overflow-hidden rounded-xl border bg-card shadow-sm transition-all hover:shadow-md"
                >
                  {post.cover_image_url ? (
                    <div className="relative h-48 overflow-hidden bg-muted">
                      <Image
                        src={post.cover_image_url}
                        alt={post.title}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    </div>
                  ) : (
                    <div className="flex h-48 items-center justify-center bg-gradient-to-br from-primary/5 to-accent/5">
                      <Newspaper className="h-12 w-12 text-muted-foreground/30" />
                    </div>
                  )}
                  <div className="p-5">
                    {(() => {
                      const cat = post.blog_categories as unknown as {
                        label_en: string;
                        label_pt_br: string;
                        label_es: string;
                      } | null;
                      const author = post.profiles as unknown as {
                        full_name: string;
                        avatar_url: string | null;
                      } | null;
                      return (
                        <>
                          <div className="mb-2 flex items-center gap-2">
                            {cat && (
                              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                                {getCategoryLabel(cat)}
                              </span>
                            )}
                            <span className="text-xs text-muted-foreground">
                              {LOCALE_LABELS[post.locale] ?? post.locale}
                            </span>
                          </div>
                          <h2 className="mb-2 line-clamp-2 font-semibold transition-colors group-hover:text-primary">
                            {post.title}
                          </h2>
                          {post.excerpt && (
                            <p className="mb-4 line-clamp-2 text-sm text-muted-foreground">
                              {post.excerpt}
                            </p>
                          )}
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <div className="flex items-center gap-1.5">
                              {author?.avatar_url ? (
                                <Image
                                  src={author.avatar_url}
                                  alt=""
                                  width={20}
                                  height={20}
                                  className="rounded-full"
                                />
                              ) : (
                                <User className="h-4 w-4" />
                              )}
                              <span>{author?.full_name ?? 'Author'}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              <span>{formatDate(post.published_at)}</span>
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </Link>
              ))}
            </div>

            {data?.hasMore && (
              <div className="mt-8 text-center">
                <button className="inline-flex items-center gap-2 rounded-lg border px-6 py-2.5 text-sm font-medium transition-colors hover:bg-accent">
                  Load more articles
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
