import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { Users, FileText, Calendar, DollarSign } from 'lucide-react';

export default async function ParentDashboard() {
  const user = await currentUser();
  if (!user) redirect('/sign-in');

  const firstName = user.firstName ?? 'Parent';

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Welcome, {firstName}</h1>
        <p className="mt-1 text-muted-foreground">
          Monitor your student&apos;s admissions progress.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Users, label: 'Students', value: '0', description: 'linked to your account' },
          { icon: FileText, label: 'Applications', value: '0', description: 'in progress' },
          { icon: Calendar, label: 'Upcoming', value: '0', description: 'deadlines this month' },
          {
            icon: DollarSign,
            label: 'Estimated Aid',
            value: '$0',
            description: 'potential scholarships',
          },
        ].map((card) => (
          <div key={card.label} className="rounded-xl border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <card.icon className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">{card.label}</p>
            </div>
            <p className="mt-2 text-3xl font-bold">{card.value}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{card.description}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border bg-card p-8 text-center shadow-sm">
        <Users className="mx-auto h-12 w-12 text-muted-foreground/40" />
        <h3 className="mt-4 text-lg font-semibold">No students linked yet</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Invite your student to connect their account with yours.
        </p>
        <button className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
          Send Invite
        </button>
      </div>
    </div>
  );
}
