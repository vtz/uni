import { UserButton } from '@clerk/nextjs';
import { currentUser } from '@clerk/nextjs/server';
import {
  GraduationCap,
  LayoutDashboard,
  School,
  Sun,
  Users,
  Gauge,
  Flag,
  Newspaper,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const studentNavItems: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/student/readiness', label: 'Readiness', icon: Gauge },
  { href: '/universities', label: 'Universities', icon: School },
  { href: '/dashboard/student/bright-futures', label: 'Bright Futures', icon: Sun },
];

const adminNavItems: NavItem[] = [
  { href: '/dashboard/admin', label: 'All Students', icon: Users },
  { href: '/universities', label: 'Universities', icon: School },
  { href: '/dashboard/admin/blog', label: 'Blog', icon: Newspaper },
  { href: '/dashboard/admin/feature-flags', label: 'Feature Flags', icon: Flag },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const role = (user?.publicMetadata as { role?: string })?.role ?? 'student';
  const navItems = role === 'admin' ? adminNavItems : studentNavItems;

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-primary" />
              <span className="font-bold hidden sm:inline">UniConsult AI</span>
            </Link>
            <nav className="flex items-center gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <item.icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            {role === 'admin' && (
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                Admin
              </span>
            )}
            <UserButton afterSignOutUrl="/" />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  );
}
