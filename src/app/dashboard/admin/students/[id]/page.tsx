import { currentUser } from '@clerk/nextjs/server';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { createAdminSupabaseClient } from '@/lib/db/supabase-admin';
import { cn } from '@/lib/utils';
import {
  ArrowLeft,
  User,
  Users,
  GraduationCap,
  FileText,
  School,
  Sun,
  Trophy,
  TrendingUp,
  MapPin,
  DollarSign,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Circle,
} from 'lucide-react';

interface Extracurricular {
  activity: string;
  role: string;
  years: number;
  hours_per_week: number;
  weeks_per_year?: number;
  is_volunteer?: boolean;
  description?: string;
}

interface HonorAward {
  name: string;
  level: string;
  year: number;
}

interface FamilyMember {
  id: string;
  full_name: string;
  relationship: string;
  email: string | null;
  phone: string | null;
  occupation: string | null;
  education_level: string | null;
  alma_mater: string | null;
}

interface Essay {
  id: string;
  title: string;
  essay_type: string;
  status: string;
  word_count: number | null;
  word_limit: number | null;
  current_content: string | null;
  prompt: string | null;
  created_at: string;
  updated_at: string;
  universities: { name: string; slug: string } | null;
}

interface CollegeListItem {
  id: string;
  category: string;
  interest_level: number;
  application_status: string;
  universities: {
    name: string;
    slug: string;
    acceptance_rate: number | null;
    type: string;
  } | null;
}

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border bg-card shadow-sm">
      <div className="flex items-center gap-2 border-b px-5 py-3">
        <Icon className="h-4 w-4 text-primary" />
        <h2 className="font-semibold">{title}</h2>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function DataRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 text-sm">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="text-right font-medium">
        {value ?? <span className="text-muted-foreground/50">--</span>}
      </span>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { color: string; icon: React.ElementType }> = {
    not_started: {
      color: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
      icon: Circle,
    },
    outline: {
      color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
      icon: Clock,
    },
    draft: {
      color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      icon: FileText,
    },
    review: {
      color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
      icon: Clock,
    },
    final: {
      color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
      icon: CheckCircle2,
    },
  };
  const c = config[status] ?? config.not_started!;
  const Icon = c.icon;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
        c.color,
      )}
    >
      <Icon className="h-3 w-3" />
      {status.replace('_', ' ')}
    </span>
  );
}

function CategoryBadge({ category }: { category: string }) {
  const colors: Record<string, string> = {
    safety: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    target: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    reach: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  };
  return (
    <span
      className={cn(
        'rounded-full px-2 py-0.5 text-xs font-medium',
        colors[category] ?? 'bg-gray-100 text-gray-600',
      )}
    >
      {category}
    </span>
  );
}

export default async function AdminStudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await currentUser();
  if (!user) redirect('/sign-in');

  const role = (user.publicMetadata as { role?: string })?.role;
  if (role !== 'admin') redirect('/dashboard');

  let supabase;
  try {
    supabase = createAdminSupabaseClient();
  } catch {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700">
          <AlertTriangle className="h-4 w-4" />
          <p>Missing SUPABASE_SERVICE_ROLE_KEY</p>
        </div>
      </div>
    );
  }

  // Fetch student with profile and family
  const { data: student, error: studentError } = await supabase
    .from('students')
    .select(
      `
      *,
      profiles!students_profile_id_fkey (
        id, clerk_user_id, full_name, email, avatar_url, phone,
        preferred_locale, role, onboarding_completed, created_at
      ),
      families!students_family_id_fkey (
        id, name, primary_language, household_income_range,
        country_of_origin, fafsa_efc, special_circumstances, notes,
        family_members (
          id, full_name, relationship, email, phone,
          occupation, education_level, alma_mater
        )
      )
    `,
    )
    .eq('id', id)
    .single();

  if (studentError || !student) {
    notFound();
  }

  // Fetch essays
  const { data: essays } = await supabase
    .from('essays')
    .select('*, universities(name, slug)')
    .eq('student_id', id)
    .order('updated_at', { ascending: false });

  // Fetch college list
  const { data: collegeList } = await supabase
    .from('college_list')
    .select('*, universities(name, slug, acceptance_rate, type)')
    .eq('student_id', id)
    .order('category', { ascending: true });

  const profile = student.profiles as Record<string, unknown> | null;
  const rawFamily = student.families as Record<string, unknown> | null;
  const familyMembers: FamilyMember[] = Array.isArray(rawFamily?.family_members)
    ? (rawFamily.family_members as FamilyMember[])
    : [];
  const family = rawFamily
    ? (Object.assign({}, rawFamily, { family_members: familyMembers }) as Record<
        string,
        unknown
      > & { family_members: FamilyMember[] })
    : null;

  const extracurriculars: Extracurricular[] = Array.isArray(student.extracurriculars)
    ? (student.extracurriculars as Extracurricular[])
    : [];
  const honorsAwards: HonorAward[] = Array.isArray(student.honors_awards)
    ? (student.honors_awards as HonorAward[])
    : [];
  const essayList: Essay[] = Array.isArray(essays) ? (essays as Essay[]) : [];
  const collegeItems: CollegeListItem[] = Array.isArray(collegeList)
    ? (collegeList as CollegeListItem[])
    : [];
  const geographicPrefs: string[] = Array.isArray(student.geographic_preferences)
    ? (student.geographic_preferences as string[])
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard/admin"
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
        <div>
          <h1 className="text-2xl font-bold">
            {(profile?.full_name as string) ?? 'Unknown Student'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {(profile?.email as string) ?? ''} · Joined{' '}
            {profile?.created_at
              ? new Date(profile.created_at as string).toLocaleDateString()
              : '--'}
          </p>
        </div>
        {profile?.onboarding_completed ? (
          <span className="ml-auto rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
            Onboarding Complete
          </span>
        ) : (
          <span className="ml-auto rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
            Onboarding Pending
          </span>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Academic Profile */}
        <Section title="Academic Profile" icon={GraduationCap}>
          <div className="space-y-1">
            <DataRow label="High School" value={student.high_school_name} />
            <DataRow
              label="Location"
              value={
                [student.high_school_city, student.high_school_state, student.high_school_country]
                  .filter(Boolean)
                  .join(', ') || null
              }
            />
            <DataRow label="Graduation Year" value={student.graduation_year} />
            <DataRow label="GPA (Unweighted)" value={student.gpa_unweighted?.toFixed(2)} />
            <DataRow label="GPA (Weighted)" value={student.gpa_weighted?.toFixed(2)} />
            <DataRow
              label="Class Rank"
              value={
                student.class_rank && student.class_size
                  ? `${student.class_rank} / ${student.class_size} (Top ${Math.round((student.class_rank / student.class_size) * 100)}%)`
                  : null
              }
            />
            <DataRow label="SAT Total" value={student.sat_total} />
            {student.sat_reading && <DataRow label="SAT R&W" value={student.sat_reading} />}
            {student.sat_math && <DataRow label="SAT Math" value={student.sat_math} />}
            <DataRow label="ACT Composite" value={student.act_composite} />
            {student.toefl_score && <DataRow label="TOEFL" value={student.toefl_score} />}
          </div>
        </Section>

        {/* Personal Info */}
        <Section title="Personal Info" icon={User}>
          <div className="space-y-1">
            <DataRow label="Citizenship" value={student.citizenship} />
            <DataRow label="International" value={student.is_international ? 'Yes' : 'No'} />
            <DataRow label="First Generation" value={student.is_first_generation ? 'Yes' : 'No'} />
            <DataRow label="Legacy" value={student.has_legacy ? 'Yes' : 'No'} />
            {student.legacy_details && (
              <DataRow label="Legacy Details" value={student.legacy_details} />
            )}
            <DataRow label="Intended Major" value={student.intended_major} />
            <DataRow
              label="Alternate Majors"
              value={student.alternate_majors?.length ? student.alternate_majors.join(', ') : null}
            />
            <DataRow
              label="Career Interests"
              value={student.career_interests?.length ? student.career_interests.join(', ') : null}
            />
            <DataRow label="Campus Size" value={student.campus_size_preference} />
            <DataRow label="Locale" value={profile?.preferred_locale as string} />
          </div>
        </Section>

        {/* Bright Futures */}
        <Section title="Bright Futures" icon={Sun}>
          <div className="space-y-1">
            <DataRow label="Eligible" value={student.bright_futures_eligible ? 'Yes' : 'No'} />
            <DataRow label="Tier" value={student.bright_futures_tier} />
            <DataRow label="Service Hours" value={student.service_hours} />
          </div>
        </Section>

        {/* Family */}
        <Section title="Family" icon={Users}>
          {family ? (
            <div className="space-y-4">
              <div className="space-y-1">
                <DataRow label="Family Name" value={family.name as string} />
                <DataRow label="Country of Origin" value={family.country_of_origin as string} />
                <DataRow label="Primary Language" value={family.primary_language as string} />
                <DataRow label="Household Income" value={family.household_income_range as string} />
                <DataRow label="FAFSA EFC" value={family.fafsa_efc as string} />
                {(family.special_circumstances as string | null) && (
                  <DataRow
                    label="Special Circumstances"
                    value={family.special_circumstances as string}
                  />
                )}
              </div>
              {family.family_members?.length > 0 && (
                <div>
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Family Members
                  </h4>
                  <div className="space-y-2">
                    {family.family_members.map((m: FamilyMember) => (
                      <div key={m.id} className="rounded-lg border bg-muted/30 p-3 text-sm">
                        <p className="font-medium">
                          {m.full_name}{' '}
                          <span className="font-normal text-muted-foreground">
                            ({m.relationship})
                          </span>
                        </p>
                        {m.email && <p className="text-xs text-muted-foreground">{m.email}</p>}
                        {m.occupation && (
                          <p className="text-xs text-muted-foreground">
                            Occupation: {m.occupation}
                          </p>
                        )}
                        {m.education_level && (
                          <p className="text-xs text-muted-foreground">
                            Education: {m.education_level}
                          </p>
                        )}
                        {m.alma_mater && (
                          <p className="text-xs text-muted-foreground">
                            Alma Mater: {m.alma_mater}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No family data</p>
          )}
        </Section>
      </div>

      {/* Extracurriculars */}
      <Section title={`Extracurriculars (${extracurriculars.length})`} icon={TrendingUp}>
        {extracurriculars.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {extracurriculars.map((ec, i) => (
              <div key={i} className="rounded-lg border bg-muted/30 p-3 text-sm">
                <div className="flex items-start justify-between">
                  <p className="font-medium">{ec.activity}</p>
                  {ec.is_volunteer && (
                    <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700">
                      Volunteer
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {ec.role} · {ec.years}yr · {ec.hours_per_week}h/wk
                </p>
                {ec.description && (
                  <p className="mt-1 text-xs text-muted-foreground">{ec.description}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No activities recorded</p>
        )}
      </Section>

      {/* Honors & Awards */}
      <Section title={`Honors & Awards (${honorsAwards.length})`} icon={Trophy}>
        {honorsAwards.length > 0 ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {honorsAwards.map((h, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-lg border bg-muted/30 p-3 text-sm"
              >
                <Trophy className="h-4 w-4 shrink-0 text-amber-500" />
                <div>
                  <p className="font-medium">{h.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">
                    {h.level} · {h.year}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No awards recorded</p>
        )}
      </Section>

      {/* College List */}
      <Section title={`College List (${collegeItems.length})`} icon={School}>
        {collegeItems.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                    University
                  </th>
                  <th className="px-3 py-2 text-center font-medium text-muted-foreground">
                    Category
                  </th>
                  <th className="px-3 py-2 text-center font-medium text-muted-foreground">
                    Interest
                  </th>
                  <th className="px-3 py-2 text-center font-medium text-muted-foreground">
                    Accept Rate
                  </th>
                  <th className="px-3 py-2 text-center font-medium text-muted-foreground">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {collegeItems.map((item) => (
                  <tr key={item.id} className="hover:bg-muted/30">
                    <td className="px-3 py-2 font-medium">
                      {item.universities?.name ?? 'Unknown'}
                    </td>
                    <td className="px-3 py-2 text-center">
                      <CategoryBadge category={item.category} />
                    </td>
                    <td className="px-3 py-2 text-center">{item.interest_level}/10</td>
                    <td className="px-3 py-2 text-center">
                      {item.universities?.acceptance_rate
                        ? `${item.universities.acceptance_rate}%`
                        : '--'}
                    </td>
                    <td className="px-3 py-2 text-center">
                      <StatusBadge status={item.application_status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No universities added yet</p>
        )}
      </Section>

      {/* Essays */}
      <Section title={`Essays (${essayList.length})`} icon={FileText}>
        {essayList.length > 0 ? (
          <div className="space-y-3">
            {essayList.map((essay) => (
              <div key={essay.id} className="rounded-lg border bg-muted/30 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{essay.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {essay.essay_type.replace('_', ' ')}
                      {essay.universities && ` · ${essay.universities.name}`}
                    </p>
                  </div>
                  <StatusBadge status={essay.status} />
                </div>
                {essay.prompt && (
                  <p className="mt-2 text-xs italic text-muted-foreground line-clamp-2">
                    Prompt: {essay.prompt}
                  </p>
                )}
                <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                  <span>
                    {essay.word_count ?? 0}
                    {essay.word_limit ? ` / ${essay.word_limit}` : ''} words
                  </span>
                  <span>Updated {new Date(essay.updated_at).toLocaleDateString()}</span>
                </div>
                {essay.current_content && (
                  <div className="mt-3 rounded border bg-background p-3 text-sm">
                    <p className="line-clamp-6 whitespace-pre-wrap">{essay.current_content}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center py-6 text-center">
            <FileText className="h-8 w-8 text-muted-foreground/30" />
            <p className="mt-2 text-sm text-muted-foreground">No essays yet</p>
          </div>
        )}
      </Section>

      {/* Geographic Preferences */}
      {geographicPrefs.length > 0 && (
        <Section title="Geographic Preferences" icon={MapPin}>
          <div className="flex flex-wrap gap-2">
            {geographicPrefs.map((pref) => (
              <span
                key={pref}
                className="rounded-full border bg-muted/50 px-3 py-1 text-xs font-medium"
              >
                {pref}
              </span>
            ))}
          </div>
        </Section>
      )}

      {/* Financial */}
      {family &&
      ((family.household_income_range as string | null) || (family.fafsa_efc as string | null)) ? (
        <Section title="Financial Context" icon={DollarSign}>
          <div className="space-y-1">
            <DataRow label="Household Income" value={family.household_income_range as string} />
            <DataRow label="FAFSA EFC" value={family.fafsa_efc as string} />
          </div>
        </Section>
      ) : null}
    </div>
  );
}
