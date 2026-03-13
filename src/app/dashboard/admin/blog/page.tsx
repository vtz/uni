'use client';

import { useState } from 'react';
import { trpc } from '@/lib/trpc/client';
import Link from 'next/link';
import { Newspaper, Plus, Pencil, Trash2, Eye, Calendar, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

const LOCALE_LABELS: Record<string, string> = {
  en: 'EN',
  'pt-BR': 'PT',
  es: 'ES',
};

function formatDate(dateStr: string | null) {
  if (!dateStr) return '--';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function AdminBlogPage() {
  const [statusFilter, setStatusFilter] = useState<'draft' | 'published' | undefined>(undefined);

  const { data, isLoading, refetch } = trpc.blog.listAll.useQuery({
    status: statusFilter,
    limit: 50,
    offset: 0,
  });

  const deleteMutation = trpc.blog.delete.useMutation({
    onSuccess: () => refetch(),
  });

  const posts = data?.posts ?? [];

  function handleDelete(id: string, title: string) {
    if (confirm(`Delete "${title}"? This cannot be undone.`)) {
      deleteMutation.mutate({ id });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Blog Posts</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage articles and content for the public blog.
          </p>
        </div>
        <Link
          href="/dashboard/admin/blog/new"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          New Post
        </Link>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Status:</span>
        {[
          { label: 'All', value: undefined },
          { label: 'Published', value: 'published' as const },
          { label: 'Drafts', value: 'draft' as const },
        ].map((opt) => (
          <button
            key={opt.label}
            onClick={() => setStatusFilter(opt.value)}
            className={cn(
              'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
              statusFilter === opt.value
                ? 'border-primary bg-primary text-primary-foreground'
                : 'hover:bg-accent',
            )}
          >
            {opt.label}
          </button>
        ))}
        <span className="ml-auto text-sm text-muted-foreground">
          {data?.total ?? 0} post{(data?.total ?? 0) !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-lg border bg-muted/50" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 text-center shadow-sm">
          <Newspaper className="mx-auto h-12 w-12 text-muted-foreground/40" />
          <h3 className="mt-4 text-lg font-semibold">No blog posts yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Create your first post to get started.
          </p>
          <Link
            href="/dashboard/admin/blog/new"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            New Post
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Title</th>
                  <th className="px-4 py-3 text-center font-medium text-muted-foreground">
                    Status
                  </th>
                  <th className="px-4 py-3 text-center font-medium text-muted-foreground">
                    Category
                  </th>
                  <th className="px-4 py-3 text-center font-medium text-muted-foreground">
                    <Globe className="mx-auto h-4 w-4" />
                  </th>
                  <th className="px-4 py-3 text-center font-medium text-muted-foreground">
                    Published
                  </th>
                  <th className="px-4 py-3 text-center font-medium text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {posts.map((post) => {
                  const category = post.blog_categories as unknown as {
                    id: string;
                    name: string;
                    label_en: string;
                  } | null;
                  const author = post.profiles as unknown as {
                    full_name: string;
                  } | null;

                  return (
                    <tr key={post.id} className="transition-colors hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-medium">{post.title}</p>
                          <p className="text-xs text-muted-foreground">
                            by {author?.full_name ?? 'Unknown'} &middot; {post.slug}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={cn(
                            'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                            post.status === 'published'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                              : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
                          )}
                        >
                          {post.status === 'published' ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="text-xs">{category?.label_en ?? '--'}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="rounded border px-1.5 py-0.5 text-xs font-medium">
                          {LOCALE_LABELS[post.locale] ?? post.locale}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          {formatDate(post.published_at)}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          {post.status === 'published' && (
                            <Link
                              href={`/blog/${post.slug}`}
                              target="_blank"
                              className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                              title="View"
                            >
                              <Eye className="h-4 w-4" />
                            </Link>
                          )}
                          <Link
                            href={`/dashboard/admin/blog/${post.id}/edit`}
                            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={() => handleDelete(post.id, post.title)}
                            disabled={deleteMutation.isPending}
                            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
