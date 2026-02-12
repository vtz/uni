'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { step4Schema, type Step4Data } from '@/lib/validators/onboarding-steps-4-6';
import { FormField } from './form-field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useOnboarding } from './onboarding-context';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Loader2, Plus, Trash2, GripVertical } from 'lucide-react';
import { useMemo } from 'react';

export function Step4Activities() {
  const { data, updateStep, isSaving, setIsSaving } = useOnboarding();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(step4Schema),
    defaultValues: {
      extracurriculars: [],
      ...data.step4,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'extracurriculars',
  });

  const activities = watch('extracurriculars') as Step4Data['extracurriculars'];

  const volunteerHours = useMemo(() => {
    return activities
      .filter((a) => a?.is_volunteer)
      .reduce(
        (sum, a) => sum + (a?.hours_per_week ?? 0) * (a?.weeks_per_year ?? 0) * (a?.years ?? 0),
        0,
      );
  }, [activities]);

  const onSubmit = async (values: Record<string, unknown>) => {
    setIsSaving(true);
    updateStep('step4', values);
    setIsSaving(false);
    router.push('/onboarding/step/5');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Extracurricular Activities</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          List your most significant activities. Quality over quantity — focus on depth and
          leadership.
        </p>
      </div>

      {/* Volunteer hours tracker */}
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
              Volunteer Hours (Bright Futures)
            </p>
            <p className="text-xs text-emerald-600 dark:text-emerald-400">
              FAS requires 100 hours, FMS requires 75 hours
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
              {Math.round(volunteerHours)}
            </p>
            <p className="text-xs text-emerald-600 dark:text-emerald-400">estimated hours</p>
          </div>
        </div>
        <div className="mt-2 h-2 rounded-full bg-emerald-200 dark:bg-emerald-900">
          <div
            className="h-2 rounded-full bg-emerald-500 transition-all"
            style={{ width: `${Math.min(100, (volunteerHours / 100) * 100)}%` }}
          />
        </div>
      </div>

      {/* Activity list */}
      <div className="space-y-4">
        {fields.map((field, index) => (
          <div key={field.id} className="rounded-lg border p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GripVertical className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Activity {index + 1}</span>
              </div>
              <button
                type="button"
                onClick={() => remove(index)}
                className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <FormField
                label="Activity Name"
                name={`extracurriculars.${index}.activity`}
                error={errors.extracurriculars?.[index]?.activity?.message}
                required
              >
                <Input
                  placeholder="e.g. Debate Club"
                  {...register(`extracurriculars.${index}.activity`)}
                />
              </FormField>
              <FormField
                label="Your Role"
                name={`extracurriculars.${index}.role`}
                error={errors.extracurriculars?.[index]?.role?.message}
                required
              >
                <Input
                  placeholder="e.g. President"
                  {...register(`extracurriculars.${index}.role`)}
                />
              </FormField>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <FormField label="Years" name={`extracurriculars.${index}.years`}>
                <Input
                  type="number"
                  min="0"
                  max="12"
                  {...register(`extracurriculars.${index}.years`, { valueAsNumber: true })}
                />
              </FormField>
              <FormField label="Hours/Week" name={`extracurriculars.${index}.hours_per_week`}>
                <Input
                  type="number"
                  min="0"
                  max="168"
                  {...register(`extracurriculars.${index}.hours_per_week`, { valueAsNumber: true })}
                />
              </FormField>
              <FormField label="Weeks/Year" name={`extracurriculars.${index}.weeks_per_year`}>
                <Input
                  type="number"
                  min="0"
                  max="52"
                  {...register(`extracurriculars.${index}.weeks_per_year`, { valueAsNumber: true })}
                />
              </FormField>
            </div>

            <div className="mt-3">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-input"
                  {...register(`extracurriculars.${index}.is_volunteer`)}
                />
                <span className="text-sm">
                  This is volunteer/community service (counts toward Bright Futures)
                </span>
              </label>
            </div>

            <div className="mt-3">
              <FormField label="Brief Description" name={`extracurriculars.${index}.description`}>
                <Textarea
                  placeholder="Key accomplishments, impact, growth..."
                  rows={2}
                  {...register(`extracurriculars.${index}.description`)}
                />
              </FormField>
            </div>
          </div>
        ))}
      </div>

      {fields.length < 10 ? (
        <button
          type="button"
          onClick={() =>
            append({
              activity: '',
              role: '',
              years: 1,
              hours_per_week: 0,
              weeks_per_year: 0,
              is_volunteer: false,
              description: '',
            })
          }
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dashed py-3 text-sm font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
        >
          <Plus className="h-4 w-4" /> Add Activity ({fields.length}/10)
        </button>
      ) : (
        <p className="text-center text-sm text-muted-foreground">Maximum 10 activities reached</p>
      )}

      <div className="flex justify-between pt-4">
        <button
          type="button"
          onClick={() => router.push('/onboarding/step/3')}
          className="inline-flex items-center gap-2 rounded-lg border px-6 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Next: Interests <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
