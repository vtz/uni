import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

export default async function DashboardPage() {
  const user = await currentUser();

  if (!user) {
    redirect('/sign-in');
  }

  const role = (user.publicMetadata as { role?: string })?.role ?? 'student';
  const onboarded = (user.publicMetadata as { onboarded?: boolean })?.onboarded ?? false;

  if (role === 'admin') {
    redirect('/dashboard/admin');
  }

  if (!onboarded) {
    redirect('/onboarding');
  }

  if (role === 'parent') {
    redirect('/dashboard/parent');
  }

  redirect('/dashboard/student');
}
