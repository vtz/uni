'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import type { PillarScore } from '@/lib/calculators/readiness-index';

const PILLAR_CONFIG = [
  { key: 'academic', label: 'Academic', color: 'bg-blue-500' },
  { key: 'activities', label: 'Activities', color: 'bg-violet-500' },
  { key: 'progress', label: 'Progress', color: 'bg-amber-500' },
  { key: 'financial', label: 'Financial', color: 'bg-emerald-500' },
] as const;

function scoreColor(score: number): string {
  if (score >= 75) return 'text-emerald-600';
  if (score >= 50) return 'text-amber-600';
  return 'text-red-500';
}

function ringStrokeColor(score: number): string {
  if (score >= 75) return 'stroke-emerald-500';
  if (score >= 50) return 'stroke-amber-500';
  return 'stroke-red-400';
}

function RadialScore({ score }: { score: number }) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="100" height="100" viewBox="0 0 100 100" className="-rotate-90">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth="8"
          className="stroke-muted/30"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - progress}
          className={`transition-all duration-700 ${ringStrokeColor(score)}`}
        />
      </svg>
      <span className={`absolute text-2xl font-bold ${scoreColor(score)}`}>{score}</span>
    </div>
  );
}

function PillarBar({
  pillar,
  data,
}: {
  pillar: (typeof PILLAR_CONFIG)[number];
  data: PillarScore;
}) {
  const pct = (data.score / data.maxScore) * 100;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">{pillar.label}</span>
        <span className="text-muted-foreground">
          {data.score}/{data.maxScore}
        </span>
      </div>
      <div className="h-2 rounded-full bg-muted/40">
        <div
          className={`h-full rounded-full transition-all duration-700 ${pillar.color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function ReadinessCardSkeleton() {
  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm animate-pulse">
      <div className="flex items-center gap-8">
        <div className="h-[100px] w-[100px] rounded-full bg-muted/40" />
        <div className="flex-1 space-y-4">
          <div className="h-4 w-48 rounded bg-muted/40" />
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-1">
                <div className="h-3 w-24 rounded bg-muted/40" />
                <div className="h-2 rounded-full bg-muted/40" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ReadinessCard() {
  const { data, isLoading, error } = trpc.readiness.getScore.useQuery();

  if (isLoading) return <ReadinessCardSkeleton />;

  if (error || !data) {
    return (
      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <p className="text-sm text-muted-foreground">
          Complete onboarding to see your Admissions Readiness Index.
        </p>
      </div>
    );
  }

  const pillars = PILLAR_CONFIG.map((p) => ({
    config: p,
    data: data[p.key] as PillarScore,
  }));

  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
        <div className="flex flex-col items-center gap-1">
          <RadialScore score={data.overall} />
          <span className="text-xs font-medium text-muted-foreground">Readiness Index</span>
        </div>

        <div className="flex-1 space-y-3 min-w-0">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Admissions Readiness</h2>
            <Link
              href="/dashboard/student/readiness"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              View Details
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {pillars.map(({ config, data: pillarData }) => (
              <PillarBar key={config.key} pillar={config} data={pillarData} />
            ))}
          </div>
        </div>
      </div>

      {data.tips.length > 0 && (
        <div className="mt-4 rounded-lg bg-muted/30 p-3">
          <p className="text-xs font-medium text-muted-foreground mb-1.5">Top Tip</p>
          <p className="text-sm">{data.tips[0]}</p>
        </div>
      )}
    </div>
  );
}
