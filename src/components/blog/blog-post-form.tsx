'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { blogPostCreateSchema, type BlogPostCreateInput } from '@/lib/validators/blog';
import { trpc } from '@/lib/trpc/client';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Eye, EyeOff, Save, Send } from 'lucide-react';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface BlogPostFormProps {
  defaultValues?: Partial<BlogPostCreateInput>;
  postId?: string;
  onSuccess?: (slug: string) => void;
}

export function BlogPostForm({ defaultValues, postId, onSuccess }: BlogPostFormProps) {
  const [showPreview, setShowPreview] = useState(false);
  const isEditing = !!postId;

  const { data: categories } = trpc.blog.listCategories.useQuery();

  const createMutation = trpc.blog.create.useMutation({
    onSuccess: (data) => onSuccess?.(data.slug),
  });

  const updateMutation = trpc.blog.update.useMutation({
    onSuccess: (data) => onSuccess?.(data.slug),
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BlogPostCreateInput>({
    resolver: zodResolver(blogPostCreateSchema),
    defaultValues: {
      title: '',
      excerpt: '',
      content: '',
      cover_image_url: '',
      locale: 'en',
      category_id: '',
      status: 'draft',
      ...defaultValues,
    },
  });

  const content = watch('content');
  const status = watch('status');
  const isPending = createMutation.isPending || updateMutation.isPending;

  function onSubmit(data: BlogPostCreateInput) {
    if (isEditing && postId) {
      updateMutation.mutate({ id: postId, ...data });
    } else {
      createMutation.mutate(data);
    }
  }

  function handleSaveAsDraft() {
    setValue('status', 'draft');
    handleSubmit(onSubmit)();
  }

  function handlePublish() {
    setValue('status', 'published');
    handleSubmit(onSubmit)();
  }

  const errorMessage = createMutation.error?.message || updateMutation.error?.message;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {errorMessage && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-400">
          {errorMessage}
        </div>
      )}

      {/* Title */}
      <div className="space-y-1.5">
        <label htmlFor="title" className="text-sm font-medium">
          Title <span className="text-red-500">*</span>
        </label>
        <Input id="title" placeholder="Article title" {...register('title')} />
        {errors.title && <p className="text-xs text-red-500">{errors.title.message}</p>}
      </div>

      {/* Excerpt */}
      <div className="space-y-1.5">
        <label htmlFor="excerpt" className="text-sm font-medium">
          Excerpt
        </label>
        <Textarea
          id="excerpt"
          placeholder="Brief summary for cards and SEO (optional)"
          rows={2}
          {...register('excerpt')}
        />
        {errors.excerpt && <p className="text-xs text-red-500">{errors.excerpt.message}</p>}
      </div>

      {/* Category + Locale row */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="category_id" className="text-sm font-medium">
            Category <span className="text-red-500">*</span>
          </label>
          <Select id="category_id" {...register('category_id')}>
            <option value="">Select a category</option>
            {categories?.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label_en}
              </option>
            ))}
          </Select>
          {errors.category_id && (
            <p className="text-xs text-red-500">{errors.category_id.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="locale" className="text-sm font-medium">
            Language
          </label>
          <Select id="locale" {...register('locale')}>
            <option value="en">English</option>
            <option value="pt-BR">Português (BR)</option>
            <option value="es">Español</option>
          </Select>
        </div>
      </div>

      {/* Cover image */}
      <div className="space-y-1.5">
        <label htmlFor="cover_image_url" className="text-sm font-medium">
          Cover Image URL
        </label>
        <Input
          id="cover_image_url"
          placeholder="https://example.com/image.jpg"
          {...register('cover_image_url')}
        />
        {errors.cover_image_url && (
          <p className="text-xs text-red-500">{errors.cover_image_url.message}</p>
        )}
      </div>

      {/* Translation group */}
      <div className="space-y-1.5">
        <label htmlFor="translation_group_id" className="text-sm font-medium">
          Translation Group ID
        </label>
        <Input
          id="translation_group_id"
          placeholder="UUID to link translations together (optional)"
          {...register('translation_group_id')}
        />
        <p className="text-xs text-muted-foreground">
          Use the same UUID across translated versions of the same article to link them.
        </p>
      </div>

      {/* Content with preview toggle */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="content" className="text-sm font-medium">
            Content (Markdown) <span className="text-red-500">*</span>
          </label>
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            {showPreview ? (
              <>
                <EyeOff className="h-3.5 w-3.5" /> Editor
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" /> Preview
              </>
            )}
          </button>
        </div>

        {showPreview ? (
          <div className="min-h-[300px] rounded-md border bg-background p-4">
            {content ? (
              <div className="prose max-w-none dark:prose-invert prose-headings:font-bold prose-a:text-primary">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Nothing to preview.</p>
            )}
          </div>
        ) : (
          <Textarea
            id="content"
            placeholder="Write your article in Markdown..."
            rows={16}
            className="font-mono text-sm"
            {...register('content')}
          />
        )}
        {errors.content && <p className="text-xs text-red-500">{errors.content.message}</p>}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 border-t pt-6">
        <button
          type="button"
          onClick={handleSaveAsDraft}
          disabled={isPending}
          className={cn(
            'inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:bg-accent',
            isPending && 'cursor-not-allowed opacity-50',
          )}
        >
          <Save className="h-4 w-4" />
          {isEditing && status === 'draft' ? 'Save Draft' : 'Save as Draft'}
        </button>
        <button
          type="button"
          onClick={handlePublish}
          disabled={isPending}
          className={cn(
            'inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90',
            isPending && 'cursor-not-allowed opacity-50',
          )}
        >
          <Send className="h-4 w-4" />
          {isEditing ? 'Update & Publish' : 'Publish'}
        </button>
      </div>
    </form>
  );
}
