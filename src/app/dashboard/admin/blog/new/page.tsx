'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { BlogPostForm } from '@/components/blog/blog-post-form';

export default function NewBlogPostPage() {
  const router = useRouter();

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
        <h1 className="text-2xl font-bold">New Blog Post</h1>
        <p className="mt-1 text-sm text-muted-foreground">Create a new article for the blog.</p>
      </div>

      <BlogPostForm
        onSuccess={(slug) => {
          router.push(`/dashboard/admin/blog`);
        }}
      />
    </div>
  );
}
