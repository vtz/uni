'use client';

import { useState, useMemo } from 'react';
import {
  calculateBrightFutures,
  estimateSavings,
  type BrightFuturesInput,
} from '@/lib/calculators/bright-futures';
import { FormField } from '@/components/forms/form-field';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { CheckCircle2, XCircle, Sun, TrendingUp, DollarSign } from 'lucide-react';

export default function BrightFuturesPage() {
  const [inputs, setInputs] = useState<BrightFuturesInput>({
    gpaWeighted: 0,
    satTotal: undefined,
    actComposite: undefined,
    serviceHours: 0,
  });

  const result = useMemo(() => calculateBrightFutures(inputs), [inputs]);
  const ufSavings = useMemo(
    () => estimateSavings(result.tier, 6380, result.semesterBookStipend),
    [result],
  );

  const update = (field: keyof BrightFuturesInput, value: string) => {
    const num = value === '' ? undefined : parseFloat(value);
    setInputs((prev) => ({ ...prev, [field]: num ?? 0 }));
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Bright Futures Calculator</h1>
        <p className="mt-1 text-muted-foreground">
          Check your eligibility for Florida&apos;s merit-based scholarship program.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Input form */}
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="mb-4 font-semibold">Your Profile</h2>
          <div className="space-y-4">
            <FormField
              label="Weighted GPA"
              name="gpa"
              hint="On a 5.0 scale (with AP/IB/Honors weighting)"
            >
              <Input
                type="number"
                step="0.01"
                min="0"
                max="5.0"
                placeholder="e.g. 4.2"
                value={inputs.gpaWeighted || ''}
                onChange={(e) => update('gpaWeighted', e.target.value)}
              />
            </FormField>
            <FormField
              label="SAT Total Score"
              name="sat"
              hint="400-1600 (leave blank if not taken)"
            >
              <Input
                type="number"
                min="400"
                max="1600"
                placeholder="e.g. 1330"
                value={inputs.satTotal ?? ''}
                onChange={(e) => update('satTotal', e.target.value)}
              />
            </FormField>
            <FormField
              label="ACT Composite Score"
              name="act"
              hint="1-36 (leave blank if not taken)"
            >
              <Input
                type="number"
                min="1"
                max="36"
                placeholder="e.g. 29"
                value={inputs.actComposite ?? ''}
                onChange={(e) => update('actComposite', e.target.value)}
              />
            </FormField>
            <FormField
              label="Community Service Hours"
              name="hours"
              hint="Total volunteer/service hours"
            >
              <Input
                type="number"
                min="0"
                placeholder="e.g. 100"
                value={inputs.serviceHours || ''}
                onChange={(e) => update('serviceHours', e.target.value)}
              />
            </FormField>
          </div>
        </div>

        {/* Results */}
        <div className="space-y-4">
          {/* Tier result */}
          <div
            className={cn(
              'rounded-xl border p-6 shadow-sm',
              result.tier === 'FAS'
                ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30'
                : result.tier === 'FMS'
                  ? 'border-blue-300 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/30'
                  : 'bg-card',
            )}
          >
            <div className="flex items-center gap-3">
              <Sun
                className={cn(
                  'h-8 w-8',
                  result.tier ? 'text-amber-500' : 'text-muted-foreground/30',
                )}
              />
              <div>
                <h3 className="text-lg font-bold">
                  {result.tier ? `${result.tierName} (${result.tier})` : 'Not Yet Eligible'}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {result.tier
                    ? `${result.coveragePercent}% tuition coverage`
                    : 'Adjust your scores to see eligibility'}
                  {result.semesterBookStipend > 0 &&
                    ` + $${result.semesterBookStipend}/semester for books`}
                </p>
              </div>
            </div>
          </div>

          {/* Requirement checklist */}
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <h3 className="mb-4 font-semibold">Requirements Checklist</h3>
            <div className="space-y-6">
              {/* FAS column */}
              <div>
                <p className="mb-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                  FAS (100% tuition)
                </p>
                <div className="space-y-2">
                  <Requirement met={result.gpaMet.fas} label="GPA 3.5+ weighted" />
                  <Requirement met={result.testMet.fas} label="SAT 1330+ or ACT 29+" />
                  <Requirement met={result.hoursMet.fas} label="100 community service hours" />
                </div>
              </div>
              {/* FMS column */}
              <div>
                <p className="mb-2 text-sm font-medium text-blue-700 dark:text-blue-400">
                  FMS (75% tuition)
                </p>
                <div className="space-y-2">
                  <Requirement met={result.gpaMet.fms} label="GPA 3.0+ weighted" />
                  <Requirement met={result.testMet.fms} label="SAT 1210+ or ACT 25+" />
                  <Requirement met={result.hoursMet.fms} label="75 community service hours" />
                </div>
              </div>
            </div>
          </div>

          {/* Progress bars */}
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <h3 className="mb-4 font-semibold flex items-center gap-2">
              <TrendingUp className="h-4 w-4" /> Progress Toward FAS
            </h3>
            <div className="space-y-4">
              <ProgressBar label="GPA" current={inputs.gpaWeighted} target={3.5} max={5} unit="" />
              <ProgressBar
                label="SAT"
                current={inputs.satTotal ?? 0}
                target={1330}
                max={1600}
                unit="pts"
              />
              <ProgressBar
                label="Service Hours"
                current={inputs.serviceHours}
                target={100}
                max={150}
                unit="hrs"
              />
            </div>
          </div>

          {/* Estimated savings */}
          {result.tier && (
            <div className="rounded-xl border bg-card p-6 shadow-sm">
              <h3 className="mb-3 font-semibold flex items-center gap-2">
                <DollarSign className="h-4 w-4" /> Estimated Savings (UF Example)
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Annual Savings</p>
                  <p className="text-2xl font-bold text-emerald-600">
                    ${ufSavings.annualSavings.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">4-Year Savings</p>
                  <p className="text-2xl font-bold text-emerald-600">
                    ${ufSavings.fourYearSavings.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Requirement({ met, label }: { met: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2">
      {met ? (
        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
      ) : (
        <XCircle className="h-4 w-4 text-muted-foreground/40" />
      )}
      <span className={cn('text-sm', met ? 'text-foreground' : 'text-muted-foreground')}>
        {label}
      </span>
    </div>
  );
}

function ProgressBar({
  label,
  current,
  target,
  max,
  unit,
}: {
  label: string;
  current: number;
  target: number;
  max: number;
  unit: string;
}) {
  const pct = Math.min(100, (current / max) * 100);
  const targetPct = (target / max) * 100;
  const met = current >= target;

  return (
    <div>
      <div className="mb-1 flex justify-between text-xs">
        <span className="font-medium">{label}</span>
        <span className={met ? 'text-emerald-600' : 'text-muted-foreground'}>
          {current}
          {unit} / {target}
          {unit}
        </span>
      </div>
      <div className="relative h-2 rounded-full bg-muted">
        <div
          className={cn('h-2 rounded-full transition-all', met ? 'bg-emerald-500' : 'bg-amber-400')}
          style={{ width: `${pct}%` }}
        />
        <div
          className="absolute top-0 h-2 w-0.5 bg-foreground/30"
          style={{ left: `${targetPct}%` }}
          title={`Target: ${target}`}
        />
      </div>
    </div>
  );
}
