import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import {
  BookOpen,
  GraduationCap,
  FileText,
  Calendar,
  MessageSquare,
  TrendingUp,
} from 'lucide-react';

const quickActions = [
  {
    icon: GraduationCap,
    title: 'My College List',
    description: 'View and manage your target universities',
    href: '/universities',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
  },
  {
    icon: FileText,
    title: 'Essays',
    description: 'Write and get AI feedback on your essays',
    href: '/dashboard/student/essays',
    color: 'text-violet-600',
    bgColor: 'bg-violet-50',
  },
  {
    icon: Calendar,
    title: 'Timeline',
    description: 'Track deadlines and upcoming tasks',
    href: '/dashboard/student/timeline',
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
  },
  {
    icon: MessageSquare,
    title: 'AI Advisor',
    description: 'Chat with your AI admissions consultant',
    href: '/dashboard/student/chat',
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
  },
  {
    icon: TrendingUp,
    title: 'Bright Futures',
    description: 'Check your scholarship eligibility',
    href: '/dashboard/student/bright-futures',
    color: 'text-orange-600',
    bgColor: 'bg-orange-50',
  },
  {
    icon: BookOpen,
    title: 'Glossary',
    description: 'Learn admissions terminology',
    href: '/glossary',
    color: 'text-rose-600',
    bgColor: 'bg-rose-50',
  },
] as const;

export default async function StudentDashboard() {
  const user = await currentUser();
  if (!user) redirect('/sign-in');

  const firstName = user.firstName ?? 'Student';

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Welcome back, {firstName}</h1>
        <p className="mt-1 text-muted-foreground">
          Here&apos;s an overview of your admissions journey.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {quickActions.map((action) => (
          <a
            key={action.title}
            href={action.href}
            className="group flex items-start gap-4 rounded-xl border bg-card p-5 shadow-sm transition-all hover:shadow-md"
          >
            <div className={`rounded-lg p-2.5 ${action.bgColor}`}>
              <action.icon className={`h-5 w-5 ${action.color}`} />
            </div>
            <div>
              <h3 className="font-semibold group-hover:text-primary">{action.title}</h3>
              <p className="mt-0.5 text-sm text-muted-foreground">{action.description}</p>
            </div>
          </a>
        ))}
      </div>

      {/* Stats placeholder */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Schools on List', value: '0', sub: 'of 13 FL universities' },
          { label: 'Essays', value: '0', sub: 'drafts in progress' },
          { label: 'Tasks Due', value: '0', sub: 'this week' },
          { label: 'Profile', value: '0%', sub: 'complete' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border bg-card p-5 shadow-sm">
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className="mt-1 text-3xl font-bold">{stat.value}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{stat.sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
