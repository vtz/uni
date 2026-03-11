import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createAdminSupabaseClient } from '@/lib/db/supabase-admin';
import {
  Users,
  GraduationCap,
  TrendingUp,
  Sun,
  AlertTriangle,
  FileText,
  School,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface StudentRow {
  id: string;
  profile_id: string;
  high_school_name: string | null;
  graduation_year: number | null;
  gpa_unweighted: number | null;
  gpa_weighted: number | null;
  sat_total: number | null;
  act_composite: number | null;
  bright_futures_tier: string | null;
  service_hours: number | null;
  intended_major: string | null;
  class_rank: number | null;
  class_size: number | null;
  is_first_generation: boolean;
  extracurriculars: unknown[];
  honors_awards: unknown[];
  profiles: {
    full_name: string;
    email: string;
    avatar_url: string | null;
    onboarding_completed: boolean;
  } | null;
  families: {
    name: string;
    primary_language: string;
    household_income_range: string | null;
    country_of_origin: string | null;
  } | null;
  essays: { count: number }[];
  college_list: { count: number }[];
}

function BrightFuturesBadge({ tier }: { tier: string | null }) {
  if (!tier) return <span className="text-xs text-muted-foreground">--</span>;
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        tier === 'FAS'
          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
          : tier === 'FMS'
            ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
            : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
      )}
    >
      <Sun className="mr-1 h-3 w-3" />
      {tier}
    </span>
  );
}

function GpaBadge({ gpa, label }: { gpa: number | null; label: string }) {
  if (gpa === null) return <span className="text-xs text-muted-foreground">--</span>;
  const color =
    gpa >= 3.5
      ? 'text-emerald-600 dark:text-emerald-400'
      : gpa >= 3.0
        ? 'text-blue-600 dark:text-blue-400'
        : gpa >= 2.5
          ? 'text-amber-600 dark:text-amber-400'
          : 'text-red-600 dark:text-red-400';
  return (
    <div className="text-center">
      <p className={cn('text-sm font-semibold', color)}>{gpa.toFixed(2)}</p>
      <p className="text-[10px] text-muted-foreground">{label}</p>
    </div>
  );
}

export default async function AdminDashboardPage() {
  const user = await currentUser();
  if (!user) redirect('/sign-in');

  const role = (user.publicMetadata as { role?: string })?.role;
  if (role !== 'admin') redirect('/dashboard');

  let supabase;
  try {
    supabase = createAdminSupabaseClient();
  } catch {
    return (
      <div className="space-y-8">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <div className="flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <p>Missing SUPABASE_SERVICE_ROLE_KEY environment variable. Add it to .env.local</p>
        </div>
      </div>
    );
  }

  const { data: students, error } = await supabase
    .from('students')
    .select(
      `
      id,
      profile_id,
      high_school_name,
      graduation_year,
      gpa_unweighted,
      gpa_weighted,
      sat_total,
      act_composite,
      bright_futures_tier,
      service_hours,
      intended_major,
      class_rank,
      class_size,
      is_first_generation,
      extracurriculars,
      honors_awards,
      profiles!students_profile_id_fkey (
        full_name,
        email,
        avatar_url,
        onboarding_completed
      ),
      families!students_family_id_fkey (
        name,
        primary_language,
        household_income_range,
        country_of_origin
      ),
      essays(count),
      college_list(count)
    `,
    )
    .order('gpa_weighted', { ascending: false });

  const studentRows = (students as unknown as StudentRow[]) ?? [];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="mt-1 text-muted-foreground">Overview of all students in the system.</p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border bg-card px-4 py-2 shadow-sm">
          <Users className="h-5 w-5 text-primary" />
          <div>
            <p className="text-2xl font-bold">{studentRows.length}</p>
            <p className="text-xs text-muted-foreground">Total Students</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <p>Error loading students: {error.message}</p>
        </div>
      )}

      {/* Profiles that haven't completed onboarding */}
      {await (async () => {
        const { data: pendingProfiles } = await supabase
          .from('profiles')
          .select('id, clerk_user_id, full_name, email, role, onboarding_completed, created_at')
          .eq('onboarding_completed', false)
          .order('created_at', { ascending: false });

        if (!pendingProfiles?.length) return null;

        return (
          <div className="rounded-xl border border-amber-200 bg-amber-50/50 shadow-sm dark:border-amber-800 dark:bg-amber-950/20">
            <div className="flex items-center gap-2 border-b border-amber-200 px-5 py-3 dark:border-amber-800">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <h2 className="font-semibold text-amber-800 dark:text-amber-400">
                Pending Onboarding ({pendingProfiles.length})
              </h2>
            </div>
            <div className="p-4">
              <div className="space-y-2">
                {pendingProfiles.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-lg border bg-background px-4 py-2.5 text-sm"
                  >
                    <div>
                      <p className="font-medium">{p.full_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {p.email} · {p.role}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Signed up {new Date(p.created_at).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {studentRows.length === 0 && !error && (
        <div className="rounded-xl border bg-card p-12 text-center shadow-sm">
          <GraduationCap className="mx-auto h-12 w-12 text-muted-foreground/40" />
          <h3 className="mt-4 text-lg font-semibold">No students yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Students will appear here after completing onboarding.
          </p>
        </div>
      )}

      {studentRows.length > 0 && (
        <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Student</th>
                  <th className="px-4 py-3 text-center font-medium text-muted-foreground">GPA</th>
                  <th className="px-4 py-3 text-center font-medium text-muted-foreground">
                    SAT / ACT
                  </th>
                  <th className="px-4 py-3 text-center font-medium text-muted-foreground">
                    Bright Futures
                  </th>
                  <th className="px-4 py-3 text-center font-medium text-muted-foreground">Rank</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Major</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Family</th>
                  <th className="px-4 py-3 text-center font-medium text-muted-foreground">
                    Progress
                  </th>
                  <th className="px-4 py-3 text-center font-medium text-muted-foreground"></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {studentRows.map((student) => {
                  const essayCount = student.essays?.[0]?.count ?? 0;
                  const collegeCount = student.college_list?.[0]?.count ?? 0;
                  const ecCount = Array.isArray(student.extracurriculars)
                    ? student.extracurriculars.length
                    : 0;

                  return (
                    <tr key={student.id} className="transition-colors hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <div>
                          <Link
                            href={`/dashboard/admin/students/${student.id}`}
                            className="font-medium text-foreground hover:text-primary hover:underline"
                          >
                            {student.profiles?.full_name ?? 'Unknown'}
                          </Link>
                          <p className="text-xs text-muted-foreground">{student.profiles?.email}</p>
                          <p className="text-xs text-muted-foreground">
                            {student.high_school_name} &middot; Class of {student.graduation_year}
                          </p>
                          <div className="mt-0.5 flex gap-1">
                            {student.is_first_generation && (
                              <span className="inline-block rounded bg-violet-100 px-1.5 py-0.5 text-[10px] font-medium text-violet-700 dark:bg-violet-900/30 dark:text-violet-400">
                                First Gen
                              </span>
                            )}
                            {!student.profiles?.onboarding_completed && (
                              <span className="inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                                Onboarding Pending
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-3">
                          <GpaBadge gpa={student.gpa_unweighted} label="UW" />
                          <GpaBadge gpa={student.gpa_weighted} label="W" />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div>
                          {student.sat_total && (
                            <p className="font-medium">{student.sat_total} SAT</p>
                          )}
                          {student.act_composite && (
                            <p className="text-xs text-muted-foreground">
                              {student.act_composite} ACT
                            </p>
                          )}
                          {!student.sat_total && !student.act_composite && (
                            <span className="text-xs text-muted-foreground">--</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <BrightFuturesBadge tier={student.bright_futures_tier} />
                        {student.service_hours !== null && student.service_hours > 0 && (
                          <p className="mt-0.5 text-[10px] text-muted-foreground">
                            {student.service_hours} hrs
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {student.class_rank && student.class_size ? (
                          <div>
                            <p className="font-medium">
                              {student.class_rank}/{student.class_size}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              Top {Math.round((student.class_rank / student.class_size) * 100)}%
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">--</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm">
                          {student.intended_major ?? (
                            <span className="text-muted-foreground">Undecided</span>
                          )}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        {student.families ? (
                          <div>
                            <p className="text-sm">{student.families.name}</p>
                            <p className="text-[10px] text-muted-foreground">
                              {student.families.country_of_origin &&
                                `${student.families.country_of_origin} · `}
                              {student.families.household_income_range ?? 'N/A'}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">--</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-3">
                          <div className="text-center" title="Activities">
                            <p className="font-medium">{ecCount}</p>
                            <p className="text-[10px] text-muted-foreground">
                              <TrendingUp className="mr-0.5 inline h-3 w-3" />
                              ECs
                            </p>
                          </div>
                          <div className="text-center" title="College List">
                            <p className="font-medium">{collegeCount}</p>
                            <p className="text-[10px] text-muted-foreground">
                              <School className="mr-0.5 inline h-3 w-3" />
                              Schools
                            </p>
                          </div>
                          <div className="text-center" title="Essays">
                            <p className="font-medium">{essayCount}</p>
                            <p className="text-[10px] text-muted-foreground">
                              <FileText className="mr-0.5 inline h-3 w-3" />
                              Essays
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Link
                          href={`/dashboard/admin/students/${student.id}`}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-primary hover:bg-primary/10"
                        >
                          View <ExternalLink className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
