import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  getUniversityBySlug,
  getAllSlugs,
  formatPlatform,
  formatValue,
  formatEssayType,
  type EssayPrompt,
} from '@/lib/universities-data';
import {
  ArrowLeft,
  ExternalLink,
  Calendar,
  DollarSign,
  GraduationCap,
  FileText,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  Info,
  Star,
  Lightbulb,
  XCircle,
  Globe,
  Users,
  Award,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const uni = getUniversityBySlug(slug);
  if (!uni) return { title: 'University Not Found' };
  return {
    title: `${uni.name} – Application Guide | UniConsult AI`,
    description: `Complete application guide for ${uni.name}: admission stats, deadlines, costs, essay prompts, and strategic tips.`,
  };
}

export default async function UniversityDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const uni = getUniversityBySlug(slug);

  if (!uni) notFound();

  const adm = uni.admission;
  const dl = uni.deadlines;
  const costs = uni.costs;
  const app = uni.application;
  const essays = app.essays;

  const tuitionInState = costs.tuition_in_state ?? costs.tuition;
  const tuitionOutState = costs.tuition_out_of_state ?? costs.tuition;
  const fmt = (n: number | undefined) => (n != null ? `$${n.toLocaleString()}` : '—');

  const isLettersRequired =
    typeof app.letters_of_recommendation === 'object'
      ? app.letters_of_recommendation.required
      : false;
  const lettersLabel =
    typeof app.letters_of_recommendation === 'object'
      ? `Required (${app.letters_of_recommendation.counselor} counselor + ${app.letters_of_recommendation.teacher} teacher)`
      : formatValue(app.letters_of_recommendation);

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="border-b bg-background">
        <div className="mx-auto max-w-4xl px-6 py-8">
          <Link
            href="/universities"
            className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            All Universities
          </Link>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold">{uni.name}</h1>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  {uni.short_name}
                </span>
              </div>
              <p className="mt-1 text-muted-foreground">
                {uni.city}, {uni.state} &middot;{' '}
                {uni.type === 'public'
                  ? 'Public'
                  : uni.type === 'private_nonprofit'
                    ? 'Private'
                    : uni.type}
                {uni.fl_sus_member && ' · FL State University System'}
              </p>
            </div>
            <div className="flex gap-2">
              <a
                href={uni.website_admissions}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Admissions Site
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href={uni.website_main}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:bg-accent"
              >
                Website
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {uni.notes && (
            <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-300">
              <Info className="mr-1.5 inline h-4 w-4" />
              {uni.notes}
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-8 space-y-8">
        {/* Admission Stats */}
        <Section icon={GraduationCap} title="Admission Statistics">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Acceptance Rate"
              value={`${adm.acceptance_rate_overall}%`}
              sub={
                adm.acceptance_rate_early_action
                  ? `EA: ${adm.acceptance_rate_early_action}%`
                  : undefined
              }
              highlight
            />
            <StatCard
              label="GPA Range"
              value={
                adm.gpa_admitted_25th && adm.gpa_admitted_75th
                  ? `${adm.gpa_admitted_25th} – ${adm.gpa_admitted_75th}`
                  : '—'
              }
              sub={adm.gpa_scale ? `${adm.gpa_scale} scale` : undefined}
            />
            <StatCard
              label="SAT Range"
              value={
                adm.sat_composite_25th && adm.sat_composite_75th
                  ? `${adm.sat_composite_25th} – ${adm.sat_composite_75th}`
                  : '—'
              }
              sub={adm.superscoring_sat ? 'Superscoring ✓' : undefined}
            />
            <StatCard
              label="ACT Range"
              value={
                adm.act_composite_25th && adm.act_composite_75th
                  ? `${adm.act_composite_25th} – ${adm.act_composite_75th}`
                  : '—'
              }
              sub={adm.superscoring_act ? 'Superscoring ✓' : undefined}
            />
          </div>
          {adm.total_applicants && (
            <p className="mt-3 text-sm text-muted-foreground">
              {adm.total_applicants.toLocaleString()} applicants &middot;{' '}
              {adm.total_admitted?.toLocaleString()} admitted &middot;{' '}
              {adm.total_enrolled?.toLocaleString()} enrolled
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            {adm.accepts_clt && (
              <span className="rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400">
                Accepts CLT
              </span>
            )}
            {uni.accepts_bright_futures && (
              <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-amber-700 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-400">
                Bright Futures ✓
              </span>
            )}
            {uni.honors_program && (
              <span className="rounded-full border border-violet-300 bg-violet-50 px-2.5 py-1 text-violet-700 dark:border-violet-800 dark:bg-violet-950/30 dark:text-violet-400">
                Honors Program
              </span>
            )}
          </div>
        </Section>

        {/* Deadlines */}
        <Section icon={Calendar} title="Important Deadlines">
          <div className="grid gap-3 sm:grid-cols-2">
            {dl.early_action_deadline && (
              <DeadlineCard
                label="Early Action"
                date={dl.early_action_deadline}
                notification={dl.early_action_notification}
              />
            )}
            {dl.early_decision_1_deadline && (
              <DeadlineCard
                label="Early Decision I"
                date={dl.early_decision_1_deadline}
                notification={dl.early_decision_1_notification}
              />
            )}
            {dl.early_decision_2_deadline && (
              <DeadlineCard
                label="Early Decision II"
                date={dl.early_decision_2_deadline}
                notification={dl.early_decision_2_notification}
              />
            )}
            {dl.regular_decision_deadline && (
              <DeadlineCard
                label="Regular Decision"
                date={dl.regular_decision_deadline}
                notification={dl.regular_decision_notification}
              />
            )}
            {dl.rolling_deadline && <DeadlineCard label="Rolling" date={dl.rolling_deadline} />}
            {dl.priority_deadline && <DeadlineCard label="Priority" date={dl.priority_deadline} />}
            {dl.commitment_deadline && (
              <DeadlineCard label="Commitment Deadline" date={dl.commitment_deadline} />
            )}
          </div>
          {dl.notes && (
            <p className="mt-3 text-sm text-muted-foreground">
              <Info className="mr-1 inline h-3.5 w-3.5" />
              {dl.notes}
            </p>
          )}
        </Section>

        {/* Costs */}
        <Section icon={DollarSign} title="Costs">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard label="In-State Tuition" value={fmt(tuitionInState)} sub="per year" />
            <StatCard label="Out-of-State Tuition" value={fmt(tuitionOutState)} sub="per year" />
            <StatCard
              label="Room & Board"
              value={
                typeof costs.room_and_board === 'number'
                  ? fmt(costs.room_and_board)
                  : (costs.room_and_board?.toString() ?? '—')
              }
              sub="per year"
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span>Application Fee: {fmt(costs.application_fee)}</span>
            {costs.application_fee_waived_if_early && (
              <span className="text-emerald-600 dark:text-emerald-400">
                Fee waived if applied early!
              </span>
            )}
            {costs.total_cost_of_attendance_in_state && (
              <span>Total CoA (in-state): {fmt(costs.total_cost_of_attendance_in_state)}</span>
            )}
          </div>
          {costs.notes && (
            <p className="mt-2 text-sm text-muted-foreground">
              <Info className="mr-1 inline h-3.5 w-3.5" />
              {costs.notes}
            </p>
          )}
        </Section>

        {/* Application Details */}
        <Section icon={FileText} title="Application Details">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <h4 className="mb-2 text-sm font-semibold text-muted-foreground">Platforms</h4>
              <div className="flex flex-wrap gap-2">
                {app.platforms.map((p) => (
                  <span
                    key={p}
                    className="rounded-lg border bg-card px-3 py-1.5 text-sm font-medium"
                  >
                    <Globe className="mr-1 inline h-3.5 w-3.5 text-muted-foreground" />
                    {formatPlatform(p)}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h4 className="mb-2 text-sm font-semibold text-muted-foreground">
                Letters of Recommendation
              </h4>
              <div className="flex items-center gap-2 text-sm">
                {isLettersRequired ? (
                  <CheckCircle2 className="h-4 w-4 text-amber-500" />
                ) : (
                  <Info className="h-4 w-4 text-muted-foreground" />
                )}
                <span>{lettersLabel}</span>
              </div>
            </div>
            <div>
              <h4 className="mb-2 text-sm font-semibold text-muted-foreground">
                Demonstrated Interest
              </h4>
              <div className="flex items-center gap-2 text-sm">
                {app.demonstrated_interest_tracked || uni.demonstrated_interest_tracked ? (
                  <>
                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                    <span className="font-medium text-amber-700 dark:text-amber-400">
                      Tracked — visit, attend events, engage!
                    </span>
                  </>
                ) : (
                  <>
                    <Info className="h-4 w-4 text-muted-foreground" />
                    <span>Not tracked</span>
                  </>
                )}
              </div>
            </div>
            {uni.css_profile_required && (
              <div>
                <h4 className="mb-2 text-sm font-semibold text-muted-foreground">CSS Profile</h4>
                <div className="flex items-center gap-2 text-sm">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  <span className="font-medium">Required for financial aid</span>
                </div>
              </div>
            )}
          </div>
        </Section>

        {/* Course Requirements */}
        {uni.requirements && (
          <Section icon={BookOpen} title="High School Course Requirements">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {uni.requirements.required_years_english != null && (
                <ReqCard label="English" years={uni.requirements.required_years_english} />
              )}
              {uni.requirements.required_years_math != null && (
                <ReqCard label="Math" years={uni.requirements.required_years_math} />
              )}
              {uni.requirements.required_years_science != null && (
                <ReqCard label="Science" years={uni.requirements.required_years_science} />
              )}
              {uni.requirements.required_years_social_studies != null && (
                <ReqCard
                  label="Social Studies"
                  years={uni.requirements.required_years_social_studies}
                />
              )}
              {uni.requirements.required_years_foreign_language != null && (
                <ReqCard
                  label="Foreign Language"
                  years={uni.requirements.required_years_foreign_language}
                />
              )}
            </div>
          </Section>
        )}

        {/* Essays Section */}
        <Section icon={FileText} title="Essays">
          <div className="mb-4 flex flex-wrap gap-3">
            <EssayBadge count={essays.required_count} type="required" />
            <EssayBadge count={essays.optional_count} type="optional" />
          </div>

          {essays.notes && (
            <p className="mb-4 text-sm text-muted-foreground">
              <Info className="mr-1 inline h-3.5 w-3.5" />
              {essays.notes}
            </p>
          )}

          {essays.prompts && essays.prompts.length > 0 && (
            <div className="space-y-6">
              {essays.prompts.map((prompt) => (
                <EssayPromptCard key={prompt.id} prompt={prompt} />
              ))}
            </div>
          )}

          {/* Honors essay */}
          {essays.honors_essay && (
            <div className="mt-6">
              <h4 className="mb-3 flex items-center gap-2 font-semibold">
                <Award className="h-4 w-4 text-violet-500" />
                Honors Program Essay — {essays.honors_essay.word_limit} words
              </h4>
              <blockquote className="rounded-lg border-l-4 border-violet-400 bg-violet-50 p-4 text-sm italic text-violet-900 dark:bg-violet-950/30 dark:text-violet-200">
                &ldquo;{essays.honors_essay.prompt}&rdquo;
              </blockquote>
            </div>
          )}

          {/* Innovation Academy */}
          {essays.innovation_academy_essay && (
            <div className="mt-6">
              <h4 className="mb-3 flex items-center gap-2 font-semibold">
                <Lightbulb className="h-4 w-4 text-amber-500" />
                Innovation Academy Essay — {essays.innovation_academy_essay.word_limit_min}-
                {essays.innovation_academy_essay.word_limit_max} words
              </h4>
              <blockquote className="rounded-lg border-l-4 border-amber-400 bg-amber-50 p-4 text-sm italic text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
                &ldquo;{essays.innovation_academy_essay.prompt}&rdquo;
              </blockquote>
            </div>
          )}

          {/* Special programs */}
          {essays.special_programs && essays.special_programs.length > 0 && (
            <div className="mt-6">
              <h4 className="mb-3 font-semibold">Special Programs</h4>
              <div className="space-y-2">
                {essays.special_programs.map((prog) => (
                  <div key={prog.name} className="rounded-lg border p-3 text-sm">
                    <p className="font-medium">{prog.name}</p>
                    {prog.deadline && (
                      <p className="text-xs text-muted-foreground">Deadline: {prog.deadline}</p>
                    )}
                    {prog.requires_additional_essay && (
                      <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                        Requires additional essay
                      </p>
                    )}
                    {prog.notes && (
                      <p className="mt-1 text-xs text-muted-foreground">{prog.notes}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </Section>

        {/* Scholarship deadlines */}
        {app.scholarship_deadlines && (
          <Section icon={Award} title="Scholarship Deadlines">
            <div className="grid gap-3 sm:grid-cols-2">
              {Object.entries(app.scholarship_deadlines).map(([key, value]) => (
                <div key={key} className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">{formatValue(key)}</p>
                  <p className="mt-0.5 font-semibold">{value}</p>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Values */}
        <Section icon={Star} title="What This University Values">
          <div className="flex flex-wrap gap-2">
            {app.values.map((v) => (
              <span
                key={v}
                className="rounded-full border border-primary/30 bg-primary/5 px-3 py-1.5 text-sm font-medium text-primary"
              >
                {formatValue(v)}
              </span>
            ))}
          </div>
          {app.context && (
            <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-300">
              <Info className="mr-1.5 inline h-4 w-4" />
              {app.context}
            </div>
          )}
        </Section>

        {/* Sources */}
        {uni.data_sources && uni.data_sources.length > 0 && (
          <div className="border-t pt-6">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Data Sources
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {uni.data_sources.map((src, i) => (
                <a
                  key={i}
                  href={src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                >
                  {new URL(src).hostname}
                  <ExternalLink className="ml-0.5 inline h-3 w-3" />
                </a>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// --- Sub-components ---

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border bg-card p-6 shadow-sm">
      <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
        <Icon className="h-5 w-5 text-primary" />
        {title}
      </h2>
      {children}
    </section>
  );
}

function StatCard({
  label,
  value,
  sub,
  highlight,
}: {
  label: string;
  value: string;
  sub?: string;
  highlight?: boolean;
}) {
  return (
    <div className={cn('rounded-lg border p-4', highlight && 'border-primary/30 bg-primary/5')}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-bold">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

function DeadlineCard({
  label,
  date,
  notification,
}: {
  label: string;
  date: string;
  notification?: string;
}) {
  const formatted = date.match(/^\d{4}-\d{2}-\d{2}$/)
    ? new Date(date + 'T12:00:00').toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : date;

  return (
    <div className="rounded-lg border p-3">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-semibold">{formatted}</p>
      {notification && (
        <p className="mt-1 text-xs text-muted-foreground">Notification: {notification}</p>
      )}
    </div>
  );
}

function ReqCard({ label, years }: { label: string; years: number }) {
  return (
    <div className="rounded-lg border p-3 text-center">
      <p className="text-2xl font-bold">{years}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function EssayBadge({ count, type }: { count: number; type: 'required' | 'optional' }) {
  if (count === 0 && type === 'required') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400">
        <CheckCircle2 className="h-3.5 w-3.5" />
        No required essays
      </span>
    );
  }
  if (count === 0) return null;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-3 py-1 text-sm font-medium',
        type === 'required'
          ? 'border-red-300 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-400'
          : 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-400',
      )}
    >
      {type === 'required' ? (
        <AlertTriangle className="h-3.5 w-3.5" />
      ) : (
        <Info className="h-3.5 w-3.5" />
      )}
      {count} {type} essay{count !== 1 ? 's' : ''}
    </span>
  );
}

function EssayPromptCard({ prompt }: { prompt: EssayPrompt }) {
  const borderColor = prompt.type === 'required' ? 'border-l-red-400' : 'border-l-amber-400';
  const bgColor =
    prompt.type === 'required'
      ? 'bg-red-50 dark:bg-red-950/20'
      : 'bg-amber-50 dark:bg-amber-950/20';

  return (
    <div className={cn('rounded-lg border-l-4 p-5', borderColor, bgColor)}>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {formatEssayType(prompt.type)}
        </span>
        {prompt.word_limit && (
          <span className="rounded bg-background/80 px-2 py-0.5 text-xs font-medium">
            {prompt.word_limit} words
          </span>
        )}
      </div>

      <blockquote className="text-sm italic leading-relaxed">
        &ldquo;{prompt.prompt}&rdquo;
      </blockquote>

      {prompt.when_to_use && (
        <p className="mt-3 text-sm">
          <strong>When to use:</strong> {prompt.when_to_use}
        </p>
      )}

      {prompt.tips && prompt.tips.length > 0 && (
        <div className="mt-3">
          <p className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <Lightbulb className="h-3.5 w-3.5" />
            Strategic Tips
          </p>
          <ul className="space-y-1">
            {prompt.tips.map((tip, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {prompt.common_mistakes && prompt.common_mistakes.length > 0 && (
        <div className="mt-3">
          <p className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-red-700 dark:text-red-400">
            <XCircle className="h-3.5 w-3.5" />
            Common Mistakes
          </p>
          <ul className="space-y-1">
            {prompt.common_mistakes.map((mistake, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
                <span>{mistake}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {prompt.structure && (
        <div className="mt-3">
          <p className="mb-1.5 text-xs font-semibold text-violet-700 dark:text-violet-400">
            <Users className="mr-1 inline h-3.5 w-3.5" />
            Recommended Structure
          </p>
          <div className="space-y-1">
            {Object.entries(prompt.structure).map(([key, val]) => (
              <p key={key} className="text-sm">
                <span className="font-medium">{formatValue(key)}:</span> {val}
              </p>
            ))}
          </div>
        </div>
      )}

      {prompt.the_3_Es && (
        <div className="mt-3">
          <p className="mb-1.5 text-xs font-semibold">The 3 E&apos;s (Recruiter Tips)</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {Object.entries(prompt.the_3_Es).map(([key, val]) => (
              <div key={key} className="rounded border bg-background/60 p-2">
                <p className="text-xs font-semibold capitalize">{key}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{val}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
