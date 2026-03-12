'use client';

import { trpc } from '@/lib/trpc/client';
import type { PillarScore, SubScore } from '@/lib/calculators/readiness-index';
import {
  GraduationCap,
  Trophy,
  ClipboardList,
  DollarSign,
  Lightbulb,
  ArrowLeft,
} from 'lucide-react';
import Link from 'next/link';

// ---------------------------------------------------------------------------
// Radar Chart (SVG)
// ---------------------------------------------------------------------------

const RADAR_LABELS = ['Academic', 'Activities', 'Progress', 'Financial'];
const RADAR_COLORS = ['#3b82f6', '#8b5cf6', '#f59e0b', '#10b981'];

function RadarChart({ values }: { values: [number, number, number, number] }) {
  const cx = 150;
  const cy = 150;
  const maxR = 110;
  const levels = 4;

  const angles = values.map((_, i) => (Math.PI * 2 * i) / values.length - Math.PI / 2);

  function pointAt(angle: number, r: number) {
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  }

  const gridPolygons = Array.from({ length: levels }, (_, l) => {
    const r = (maxR / levels) * (l + 1);
    return angles.map((a) => pointAt(a, r));
  });

  const dataPoints = values.map((v, i) => {
    const r = (v / 25) * maxR;
    return pointAt(angles[i]!, r);
  });
  const dataPath = dataPoints.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ') + 'Z';

  return (
    <svg viewBox="0 0 300 300" className="mx-auto w-full max-w-[300px]">
      {/* Grid polygons */}
      {gridPolygons.map((pts, l) => (
        <polygon
          key={l}
          points={pts.map((p) => `${p.x},${p.y}`).join(' ')}
          fill="none"
          className="stroke-muted/40"
          strokeWidth="1"
        />
      ))}
      {/* Axis lines */}
      {angles.map((a, i) => {
        const end = pointAt(a, maxR);
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={end.x}
            y2={end.y}
            className="stroke-muted/30"
            strokeWidth="1"
          />
        );
      })}
      {/* Data polygon */}
      <path
        d={dataPath}
        fill="hsl(var(--primary) / 0.15)"
        className="stroke-primary"
        strokeWidth="2"
      />
      {/* Data points */}
      {dataPoints.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r="4"
          fill={RADAR_COLORS[i]}
          stroke="white"
          strokeWidth="2"
        />
      ))}
      {/* Labels */}
      {angles.map((a, i) => {
        const label = pointAt(a, maxR + 22);
        return (
          <text
            key={i}
            x={label.x}
            y={label.y}
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-foreground text-xs font-medium"
          >
            {RADAR_LABELS[i]}
          </text>
        );
      })}
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Overall Score Ring
// ---------------------------------------------------------------------------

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

function OverallScore({ score }: { score: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="140" height="140" viewBox="0 0 140 140" className="-rotate-90">
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          strokeWidth="10"
          className="stroke-muted/30"
        />
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - progress}
          className={`transition-all duration-700 ${ringStrokeColor(score)}`}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className={`text-4xl font-bold ${scoreColor(score)}`}>{score}</span>
        <span className="text-xs text-muted-foreground">/100</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Pillar Detail Card
// ---------------------------------------------------------------------------

const PILLAR_META = {
  academic: {
    icon: GraduationCap,
    label: 'Academic Profile',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    barColor: 'bg-blue-500',
  },
  activities: {
    icon: Trophy,
    label: 'Activities & Differentiation',
    color: 'text-violet-600',
    bgColor: 'bg-violet-50',
    barColor: 'bg-violet-500',
  },
  progress: {
    icon: ClipboardList,
    label: 'Application Progress',
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
    barColor: 'bg-amber-500',
  },
  financial: {
    icon: DollarSign,
    label: 'Financial Planning',
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
    barColor: 'bg-emerald-500',
  },
} as const;

function PillarCard({
  pillarKey,
  data,
}: {
  pillarKey: keyof typeof PILLAR_META;
  data: PillarScore;
}) {
  const meta = PILLAR_META[pillarKey];
  const Icon = meta.icon;
  const pct = Math.round((data.score / data.maxScore) * 100);

  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className={`rounded-lg p-2 ${meta.bgColor}`}>
          <Icon className={`h-5 w-5 ${meta.color}`} />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold">{meta.label}</h3>
          <p className="text-sm text-muted-foreground">
            {data.score}/{data.maxScore} points ({pct}%)
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        {Object.entries(data.breakdown).map(([key, sub]: [string, SubScore]) => {
          const subPct = sub.max > 0 ? (sub.score / sub.max) * 100 : 0;
          return (
            <div key={key} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span>{sub.label}</span>
                <span className="text-muted-foreground font-medium">
                  {sub.score}/{sub.max}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-muted/40">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${meta.barColor}`}
                  style={{ width: `${subPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// History Chart (simple SVG line chart)
// ---------------------------------------------------------------------------

interface SnapshotPoint {
  snapshot_date: string;
  overall_score: number;
}

function HistoryChart({ data }: { data: SnapshotPoint[] }) {
  if (data.length < 2) {
    return (
      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <h3 className="font-semibold mb-2">Progress Over Time</h3>
        <p className="text-sm text-muted-foreground">
          Your progress chart will appear once you have at least 2 days of data.
        </p>
      </div>
    );
  }

  const width = 600;
  const height = 200;
  const padX = 40;
  const padY = 20;
  const chartW = width - padX * 2;
  const chartH = height - padY * 2;

  const minScore = Math.max(0, Math.min(...data.map((d) => d.overall_score)) - 10);
  const maxScore = Math.min(100, Math.max(...data.map((d) => d.overall_score)) + 10);
  const range = maxScore - minScore || 1;

  const points = data.map((d, i) => ({
    x: padX + (i / (data.length - 1)) * chartW,
    y: padY + chartH - ((d.overall_score - minScore) / range) * chartH,
    score: d.overall_score,
    date: d.snapshot_date,
  }));

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');

  const first = points[0]!;
  const last = points[points.length - 1]!;

  const areaPath = linePath + ` L${last.x},${padY + chartH} L${first.x},${padY + chartH} Z`;

  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((pct) => ({
    y: padY + chartH - pct * chartH,
    label: Math.round(minScore + pct * range),
  }));

  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm">
      <h3 className="font-semibold mb-4">Progress Over Time</h3>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full">
        {/* Grid lines */}
        {gridLines.map((g) => (
          <g key={g.label}>
            <line
              x1={padX}
              y1={g.y}
              x2={width - padX}
              y2={g.y}
              className="stroke-muted/20"
              strokeWidth="1"
            />
            <text
              x={padX - 6}
              y={g.y}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-muted-foreground text-[10px]"
            >
              {g.label}
            </text>
          </g>
        ))}
        {/* Area fill */}
        <path d={areaPath} fill="hsl(var(--primary) / 0.08)" />
        {/* Line */}
        <path d={linePath} fill="none" className="stroke-primary" strokeWidth="2" />
        {/* Data points */}
        {points.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="3"
            className="fill-primary stroke-background"
            strokeWidth="2"
          />
        ))}
        {/* Date labels (first and last) */}
        <text
          x={first.x}
          y={height - 2}
          textAnchor="start"
          className="fill-muted-foreground text-[10px]"
        >
          {formatDate(first.date)}
        </text>
        <text
          x={last.x}
          y={height - 2}
          textAnchor="end"
          className="fill-muted-foreground text-[10px]"
        >
          {formatDate(last.date)}
        </text>
      </svg>
    </div>
  );
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// ---------------------------------------------------------------------------
// Loading Skeleton
// ---------------------------------------------------------------------------

function PageSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="h-8 w-64 rounded bg-muted/40" />
      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <div className="h-[340px] rounded-xl bg-muted/40" />
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-48 rounded-xl bg-muted/40" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function ReadinessPage() {
  const { data: score, isLoading: scoreLoading, error } = trpc.readiness.getScore.useQuery();
  const { data: history, isLoading: historyLoading } = trpc.readiness.getHistory.useQuery({
    days: 90,
  });

  if (scoreLoading) return <PageSkeleton />;

  if (error || !score) {
    return (
      <div className="space-y-4">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
        <div className="rounded-xl border bg-card p-8 text-center shadow-sm">
          <p className="text-muted-foreground">
            Complete onboarding to see your Admissions Readiness Index.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold">Admissions Readiness Index</h1>
          <p className="mt-1 text-muted-foreground">
            Your comprehensive admissions preparedness score across 4 key areas.
          </p>
        </div>
      </div>

      {/* Top section: Overall + Radar */}
      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <div className="flex flex-col items-center gap-4 rounded-xl border bg-card p-6 shadow-sm">
          <OverallScore score={score.overall} />
          <div className="text-center">
            <p className="font-semibold text-lg">Overall Score</p>
            <p className="text-sm text-muted-foreground">
              {score.overall >= 75
                ? 'Strong position'
                : score.overall >= 50
                  ? 'Making progress'
                  : 'Needs attention'}
            </p>
          </div>
          <RadarChart
            values={[
              score.academic.score,
              score.activities.score,
              score.progress.score,
              score.financial.score,
            ]}
          />
        </div>

        {/* Pillar detail cards */}
        <div className="grid gap-4 sm:grid-cols-2">
          <PillarCard pillarKey="academic" data={score.academic} />
          <PillarCard pillarKey="activities" data={score.activities} />
          <PillarCard pillarKey="progress" data={score.progress} />
          <PillarCard pillarKey="financial" data={score.financial} />
        </div>
      </div>

      {/* History chart */}
      {!historyLoading && history && <HistoryChart data={history} />}

      {/* Action items */}
      {score.tips.length > 0 && (
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb className="h-5 w-5 text-amber-500" />
            <h3 className="font-semibold">Recommended Actions</h3>
          </div>
          <ul className="space-y-3">
            {score.tips.map((tip, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {i + 1}
                </span>
                <p className="text-sm leading-relaxed">{tip}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
