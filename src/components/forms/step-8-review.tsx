'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { step8Schema } from '@/lib/validators/onboarding-steps-7-8';
import type { Step1Data, Step2Data, Step3Data } from '@/lib/validators/onboarding';
import type { Step4Data, Step5Data, Step6Data } from '@/lib/validators/onboarding-steps-4-6';
import type { Step7Data, Step8Data } from '@/lib/validators/onboarding-steps-7-8';
import { FormField } from './form-field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useOnboarding } from './onboarding-context';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2, CheckCircle2, Pencil } from 'lucide-react';
import { useState } from 'react';
import { completeOnboarding } from '@/app/onboarding/actions';
import { trpc } from '@/lib/trpc/client';

export function Step8Review() {
  const { data, updateStep, isSaving, setIsSaving } = useOnboarding();
  const router = useRouter();
  const [submitted, setSubmitted] = useState(false);
  const onboardingMutation = trpc.onboarding.complete.useMutation();

  const { register, handleSubmit, watch } = useForm({
    resolver: zodResolver(step8Schema),
    defaultValues: {
      has_legacy: false,
      has_disability: false,
      has_athletic_recruitment: false,
      ...data.step8,
    },
  });

  const hasLegacy = watch('has_legacy');
  const hasDisability = watch('has_disability');
  const hasAthletic = watch('has_athletic_recruitment');

  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (values: Record<string, unknown>) => {
    setIsSaving(true);
    setError(null);
    updateStep('step8', values);

    try {
      await onboardingMutation.mutateAsync({
        step1: data.step1 as Step1Data,
        step2: data.step2 as Step2Data,
        step3: data.step3 as Step3Data,
        step4: data.step4 as Step4Data,
        step5: data.step5 as Step5Data,
        step6: data.step6 as Step6Data,
        step7: data.step7 as Step7Data,
        step8: values as Step8Data,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save profile';
      setError(message);
      setIsSaving(false);
      return;
    }

    const result = await completeOnboarding();

    if (result.error) {
      setError(result.error);
      setIsSaving(false);
      return;
    }

    try {
      sessionStorage.removeItem('onboarding-data');
    } catch {
      // Ignore
    }

    setIsSaving(false);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center py-12 text-center">
        <CheckCircle2 className="h-16 w-16 text-emerald-500" />
        <h2 className="mt-6 text-2xl font-bold">Profile Complete!</h2>
        <p className="mt-2 max-w-md text-muted-foreground">
          Great job! Your profile has been saved. Our AI is now ready to provide personalized
          university recommendations.
        </p>
        <button
          onClick={() => router.push('/dashboard')}
          className="mt-8 rounded-lg bg-primary px-8 py-3 font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Go to Dashboard
        </button>
      </div>
    );
  }

  // Summary sections from previously filled steps
  const summaryItems = [
    { label: 'Family', step: 1, filled: !!data.step1.family_name },
    { label: 'Student', step: 2, filled: !!data.step2.student_full_name },
    {
      label: 'Academic',
      step: 3,
      filled:
        Array.isArray((data.step3 as Record<string, unknown>).courses) &&
        ((data.step3 as Record<string, unknown>).courses as unknown[]).length > 0,
    },
    {
      label: 'Activities',
      step: 4,
      filled: Array.isArray((data.step4 as Record<string, unknown>).extracurriculars),
    },
    {
      label: 'Interests',
      step: 5,
      filled: !!(data.step5 as Record<string, unknown>).intended_major,
    },
    { label: 'Financial', step: 6, filled: Object.keys(data.step6).length > 0 },
    { label: 'Preferences', step: 7, filled: Object.keys(data.step7).length > 0 },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Final Details &amp; Review</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Any special circumstances, then review your complete profile.
        </p>
      </div>

      {/* Special circumstances */}
      <div className="space-y-4">
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-input"
            {...register('has_legacy')}
          />
          <span className="text-sm">
            Legacy connection (parent/sibling attended a target university)
          </span>
        </label>
        {hasLegacy && (
          <FormField label="Legacy Details" name="legacy_details" className="ml-7">
            <Input
              placeholder="e.g. Father attended UF (Class of 2000)"
              {...register('legacy_details')}
            />
          </FormField>
        )}

        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-input"
            {...register('has_disability')}
          />
          <span className="text-sm">Need disability accommodations</span>
        </label>
        {hasDisability && (
          <FormField
            label="Accommodations Needed"
            name="disability_accommodations"
            className="ml-7"
          >
            <Textarea
              placeholder="Describe any accommodations you may need..."
              rows={2}
              {...register('disability_accommodations')}
            />
          </FormField>
        )}

        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-input"
            {...register('has_athletic_recruitment')}
          />
          <span className="text-sm">Being recruited for athletics</span>
        </label>
        {hasAthletic && (
          <FormField label="Sport &amp; Details" name="sport_details" className="ml-7">
            <Input
              placeholder="e.g. Division I Soccer, contacted by UCF and FSU"
              {...register('sport_details')}
            />
          </FormField>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          Something went wrong while saving your profile. Please try again.
        </div>
      )}

      <FormField
        label="Anything else we should know?"
        name="additional_context"
        hint="Optional: any context that might be relevant to your application"
      >
        <Textarea
          placeholder="Special circumstances, unique background, specific questions..."
          rows={3}
          {...register('additional_context')}
        />
      </FormField>

      <hr />

      {/* Profile Summary */}
      <div>
        <h3 className="font-semibold">Profile Summary</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Review your completed sections before finalizing.
        </p>
        <div className="mt-4 space-y-2">
          {summaryItems.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between rounded-lg border px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <CheckCircle2
                  className={`h-5 w-5 ${item.filled ? 'text-emerald-500' : 'text-muted-foreground/30'}`}
                />
                <span className="text-sm font-medium">{item.label}</span>
              </div>
              <button
                type="button"
                onClick={() => router.push(`/onboarding/step/${item.step}`)}
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <Pencil className="h-3 w-3" /> Edit
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <button
          type="button"
          onClick={() => router.push('/onboarding/step/7')}
          className="inline-flex items-center gap-2 rounded-lg border px-6 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-8 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
        >
          {isSaving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CheckCircle2 className="h-4 w-4" />
          )}
          Finalize Profile
        </button>
      </div>
    </form>
  );
}
