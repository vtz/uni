'use client';

import { use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import { BlogPostForm } from '@/components/blog/blog-post-form';

export default function EditBlogPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const { data: post, isLoading, error } = trpc.blog.getById.useQuery({ id });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <Link
          href="/dashboard/admin/blog"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to posts
        </Link>
        <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-400">
          Post not found or you don&apos;t have permission to edit it.
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/dashboard/admin/blog"
          className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to posts
        </Link>
        <h1 className="text-2xl font-bold">Edit Blog Post</h1>
        <p className="mt-1 text-sm text-muted-foreground">Update &ldquo;{post.title}&rdquo;</p>
      </div>

      <BlogPostForm
        postId={id}
        defaultValues={{
          title: post.title,
          excerpt: post.excerpt ?? '',
          content: post.content,
          cover_image_url: post.cover_image_url ?? '',
          locale: post.locale as 'en' | 'pt-BR' | 'es',
          category_id: post.category_id,
          status: post.status as 'draft' | 'published',
          translation_group_id: post.translation_group_id ?? undefined,
        }}
        onSuccess={() => {
          router.push('/dashboard/admin/blog');
        }}
      />
    </div>
  );
}
