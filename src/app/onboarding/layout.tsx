import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { GraduationCap } from 'lucide-react';

export default async function OnboardingLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  if (!user) redirect('/sign-in');

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-14 max-w-3xl items-center gap-2 px-6">
          <GraduationCap className="h-6 w-6 text-primary" />
          <span className="font-bold">UniConsult AI</span>
          <span className="text-sm text-muted-foreground">/ Profile Setup</span>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-8">{children}</main>
    </div>
  );
}
