'use client';

import { Star, Quote } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${
            i < rating ? 'fill-amber-400 text-amber-400' : 'fill-muted text-muted'
          }`}
        />
      ))}
    </div>
  );
}

function TestimonialCard({
  testimonial,
}: {
  testimonial: {
    id: string;
    author_name: string;
    author_role: string;
    author_avatar_url: string | null;
    university_name: string | null;
    graduation_year: number | null;
    content: string;
    rating: number | null;
  };
}) {
  const initials = testimonial.author_name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="group relative flex flex-col rounded-xl border bg-card p-6 shadow-sm transition-all hover:shadow-md">
      <Quote className="absolute right-4 top-4 h-8 w-8 text-primary/10" />

      <p className="mb-6 flex-1 text-sm leading-relaxed text-muted-foreground">
        &ldquo;{testimonial.content}&rdquo;
      </p>

      {testimonial.rating && <StarRating rating={testimonial.rating} />}

      <div className="mt-4 flex items-center gap-3 border-t pt-4">
        {testimonial.author_avatar_url ? (
          <img
            src={testimonial.author_avatar_url}
            alt={testimonial.author_name}
            className="h-10 w-10 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
            {initials}
          </div>
        )}
        <div>
          <p className="text-sm font-semibold">{testimonial.author_name}</p>
          <p className="text-xs text-muted-foreground">
            {testimonial.author_role === 'parent' ? 'Parent' : 'Student'}
            {testimonial.university_name && ` · ${testimonial.university_name}`}
            {testimonial.graduation_year && ` '${String(testimonial.graduation_year).slice(-2)}`}
          </p>
        </div>
      </div>
    </div>
  );
}

function TestimonialsSkeleton() {
  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="flex flex-col rounded-xl border bg-card p-6 shadow-sm">
          <div className="mb-6 space-y-2">
            <div className="h-4 w-full animate-pulse rounded bg-muted" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
            <div className="h-4 w-4/6 animate-pulse rounded bg-muted" />
          </div>
          <div className="mt-auto flex items-center gap-3 border-t pt-4">
            <div className="h-10 w-10 animate-pulse rounded-full bg-muted" />
            <div className="space-y-1.5">
              <div className="h-3 w-24 animate-pulse rounded bg-muted" />
              <div className="h-3 w-32 animate-pulse rounded bg-muted" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function TestimonialsSection() {
  const { data, isLoading } = trpc.testimonial.list.useQuery({
    featuredOnly: true,
    limit: 6,
  });

  const testimonials = data?.testimonials ?? [];

  if (!isLoading && testimonials.length === 0) {
    return null;
  }

  return (
    <section className="border-t py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Trusted by families across Florida
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Hear from students and parents who navigated the admissions process with UniConsult AI.
          </p>
        </div>

        <div className="mt-16">
          {isLoading ? (
            <TestimonialsSkeleton />
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((t) => (
                <TestimonialCard key={t.id} testimonial={t} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
