import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { GraduationCap, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default async function OnboardingPage() {
  const user = await currentUser();
  if (!user) redirect('/sign-in');

  const onboarded = (user.publicMetadata as { onboarded?: boolean })?.onboarded;
  if (onboarded) redirect('/dashboard');

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 px-4">
      <div className="w-full max-w-lg rounded-xl border bg-card p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <div className="rounded-full bg-primary/10 p-4">
            <GraduationCap className="h-10 w-10 text-primary" />
          </div>
          <h1 className="mt-6 text-2xl font-bold">Let&apos;s get started!</h1>
          <p className="mt-2 text-muted-foreground">
            Welcome to UniConsult AI. We need to learn about you and your family to provide
            personalized guidance. This takes about 10-15 minutes.
          </p>
          <div className="mt-6 w-full space-y-3">
            <div className="flex items-center gap-3 rounded-lg border p-3 text-left text-sm">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                1
              </span>
              <span>Family background &amp; contact info</span>
            </div>
            <div className="flex items-center gap-3 rounded-lg border p-3 text-left text-sm">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                2
              </span>
              <span>Student profile &amp; academics</span>
            </div>
            <div className="flex items-center gap-3 rounded-lg border p-3 text-left text-sm">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                3
              </span>
              <span>Activities, interests &amp; goals</span>
            </div>
            <div className="flex items-center gap-3 rounded-lg border p-3 text-left text-sm">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                4
              </span>
              <span>University preferences &amp; financial info</span>
            </div>
          </div>
          <Link
            href="/onboarding/step/1"
            className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Begin Profile Setup
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
