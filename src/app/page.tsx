import Link from 'next/link';
import { currentUser } from '@clerk/nextjs/server';
import { UserButton } from '@clerk/nextjs';
import {
  GraduationCap,
  Brain,
  Globe,
  Users,
  ArrowRight,
  Sparkles,
  BookOpen,
  School,
  Newspaper,
} from 'lucide-react';
import { getFeatureFlags, evaluateFlag } from '@/lib/feature-flags';
import { createAdminSupabaseClient } from '@/lib/db/supabase-admin';
import { TestimonialsSection } from '@/components/testimonials/testimonials-section';

const features = [
  {
    icon: Brain,
    title: 'AI-Powered Guidance',
    description:
      'Get personalized recommendations based on your profile, academic history, and goals.',
  },
  {
    icon: Globe,
    title: 'Trilingual Support',
    description: 'Full support in Portuguese (BR), English, and Spanish for families worldwide.',
  },
  {
    icon: Users,
    title: 'Family-Centered',
    description:
      'Comprehensive intake forms to understand your family context and financial situation.',
  },
  {
    icon: Sparkles,
    title: 'Essay Assistance',
    description:
      "Strategic essay guidance aligned with each university's values and admission criteria.",
  },
] as const;

export default async function Home() {
  const user = await currentUser();
  const isSignedIn = !!user;

  const supabase = createAdminSupabaseClient();
  const flags = await getFeatureFlags(supabase);
  const showTestimonials = evaluateFlag(flags, 'testimonials');

  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <nav className="relative mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold tracking-tight">UniConsult AI</span>
          </div>
          <div className="hidden items-center gap-6 sm:flex">
            <Link
              href="/universities"
              className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <School className="h-4 w-4" />
              Universities
            </Link>
            <Link
              href="/glossary"
              className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <BookOpen className="h-4 w-4" />
              Glossary
            </Link>
            <Link
              href="/blog"
              className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <Newspaper className="h-4 w-4" />
              Blog
            </Link>
          </div>
          {isSignedIn ? (
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard"
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Dashboard
              </Link>
              <UserButton afterSignOutUrl="/" />
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/sign-in"
                className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Get Started
              </Link>
            </div>
          )}
        </nav>

        <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-16 sm:pt-24">
          <div className="mx-auto max-w-2xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-background/80 px-4 py-1.5 text-sm backdrop-blur-sm">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
              Now serving Florida universities
            </div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
              Your AI University
              <br />
              <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
                Admissions Consultant
              </span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              Expert-level college admissions guidance powered by AI. Get personalized strategies,
              essay help, and timeline management — at a fraction of the cost of traditional
              consulting.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/sign-up"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:shadow-md"
              >
                Start Free Consultation
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/universities"
                className="rounded-lg border px-6 py-3 text-base font-semibold transition-colors hover:bg-accent"
              >
                Explore Universities
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Features */}
      <section className="border-t bg-muted/30 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Everything a consultant offers, powered by AI
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              From profile evaluation to essay review, we cover the full admissions journey.
            </p>
          </div>

          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-xl border bg-card p-6 shadow-sm transition-all hover:shadow-md"
              >
                <div className="mb-4 inline-flex rounded-lg bg-primary/10 p-3">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mb-2 font-semibold">{feature.title}</h3>
                <p className="text-sm leading-6 text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href="/universities"
              className="group flex items-center gap-4 rounded-xl border p-6 transition-all hover:border-primary hover:shadow-md"
            >
              <div className="rounded-lg bg-blue-50 p-3 dark:bg-blue-950">
                <School className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold group-hover:text-primary">Compare Universities</h3>
                <p className="text-sm text-muted-foreground">13 Florida schools side by side</p>
              </div>
              <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
            </Link>
            <Link
              href="/glossary"
              className="group flex items-center gap-4 rounded-xl border p-6 transition-all hover:border-primary hover:shadow-md"
            >
              <div className="rounded-lg bg-violet-50 p-3 dark:bg-violet-950">
                <BookOpen className="h-6 w-6 text-violet-600" />
              </div>
              <div>
                <h3 className="font-semibold group-hover:text-primary">Admissions Glossary</h3>
                <p className="text-sm text-muted-foreground">25+ key terms explained</p>
              </div>
              <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
            </Link>
            <Link
              href="/blog"
              className="group flex items-center gap-4 rounded-xl border p-6 transition-all hover:border-primary hover:shadow-md"
            >
              <div className="rounded-lg bg-amber-50 p-3 dark:bg-amber-950">
                <Newspaper className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <h3 className="font-semibold group-hover:text-primary">Blog</h3>
                <p className="text-sm text-muted-foreground">Tips & success stories</p>
              </div>
              <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
            </Link>
            <Link
              href="/onboarding/step/1"
              className="group flex items-center gap-4 rounded-xl border p-6 transition-all hover:border-primary hover:shadow-md"
            >
              <div className="rounded-lg bg-emerald-50 p-3 dark:bg-emerald-950">
                <Users className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <h3 className="font-semibold group-hover:text-primary">Build Your Profile</h3>
                <p className="text-sm text-muted-foreground">8-step guided wizard</p>
              </div>
              <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials (feature-flagged) */}
      {showTestimonials && <TestimonialsSection />}

      {/* CTA */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="relative overflow-hidden rounded-2xl bg-primary px-8 py-16 text-center text-primary-foreground sm:px-16">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-violet-600/20" />
            <div className="relative">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Ready to start your journey?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-lg text-primary-foreground/80">
                Join families who are already using AI-powered guidance for university admissions in
                Florida.
              </p>
              <Link
                href={isSignedIn ? '/dashboard' : '/sign-up'}
                className="mt-8 inline-flex items-center gap-2 rounded-lg bg-background px-6 py-3 font-semibold text-foreground shadow-sm transition-all hover:bg-background/90"
              >
                {isSignedIn ? 'Go to Dashboard' : 'Create Free Account'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                &copy; {new Date().getFullYear()} UniConsult AI. All rights reserved.
              </span>
            </div>
            <div className="flex gap-6 text-sm text-muted-foreground">
              <Link href="/universities" className="transition-colors hover:text-foreground">
                Universities
              </Link>
              <Link href="/glossary" className="transition-colors hover:text-foreground">
                Glossary
              </Link>
              <Link href="/blog" className="transition-colors hover:text-foreground">
                Blog
              </Link>
              <Link
                href={isSignedIn ? '/dashboard' : '/sign-in'}
                className="transition-colors hover:text-foreground"
              >
                {isSignedIn ? 'Dashboard' : 'Sign In'}
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
