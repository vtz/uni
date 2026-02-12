'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { step2Schema, type Step2Data } from '@/lib/validators/onboarding';
import { FormField } from './form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useOnboarding } from './onboarding-context';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';

export function Step2Student() {
  const { data, updateStep, isSaving, setIsSaving } = useOnboarding();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(step2Schema),
    defaultValues: {
      high_school_country: 'US',
      citizenship: 'US',
      is_international: false,
      is_first_generation: false,
      ...data.step2,
    },
  });

  const isInternational = watch('is_international');

  const onSubmit = async (values: Record<string, unknown>) => {
    const typed = values as Step2Data;
    setIsSaving(true);
    updateStep('step2', typed);
    setIsSaving(false);
    router.push('/onboarding/step/3');
  };

  const currentYear = new Date().getFullYear();
  const gradYears = Array.from({ length: 6 }, (_, i) => currentYear + i);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Student Profile</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Basic information about the student applying to universities.
        </p>
      </div>

      <FormField
        label="Student Full Name"
        name="student_full_name"
        error={errors.student_full_name?.message}
        required
      >
        <Input
          id="student_full_name"
          placeholder="Full legal name"
          {...register('student_full_name')}
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="High School Name"
          name="high_school_name"
          error={errors.high_school_name?.message}
          required
        >
          <Input
            id="high_school_name"
            placeholder="e.g. Cypress Bay High School"
            {...register('high_school_name')}
          />
        </FormField>

        <FormField
          label="Graduation Year"
          name="graduation_year"
          error={errors.graduation_year?.message}
          required
        >
          <Select id="graduation_year" {...register('graduation_year', { valueAsNumber: true })}>
            <option value="">Select year...</option>
            {gradYears.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </Select>
        </FormField>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <FormField label="City" name="high_school_city" error={errors.high_school_city?.message}>
          <Input
            id="high_school_city"
            placeholder="e.g. Weston"
            {...register('high_school_city')}
          />
        </FormField>

        <FormField label="State" name="high_school_state" error={errors.high_school_state?.message}>
          <Input id="high_school_state" placeholder="e.g. FL" {...register('high_school_state')} />
        </FormField>

        <FormField
          label="Country"
          name="high_school_country"
          error={errors.high_school_country?.message}
        >
          <Input id="high_school_country" {...register('high_school_country')} />
        </FormField>
      </div>

      <hr />

      <div className="space-y-4">
        <h3 className="font-semibold">Citizenship & Background</h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Citizenship" name="citizenship" error={errors.citizenship?.message}>
            <Input
              id="citizenship"
              placeholder="e.g. US, Brazil, Colombia"
              {...register('citizenship')}
            />
          </FormField>
        </div>

        <div className="flex flex-col gap-3">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-input"
              {...register('is_international')}
            />
            <span className="text-sm">
              International student (not US citizen/permanent resident)
            </span>
          </label>

          {isInternational && (
            <p className="ml-7 text-xs text-muted-foreground">
              International students may need TOEFL/IELTS scores and have different tuition rates.
            </p>
          )}

          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-input"
              {...register('is_first_generation')}
            />
            <span className="text-sm">
              First-generation college student (neither parent has a bachelor&apos;s degree)
            </span>
          </label>
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <button
          type="button"
          onClick={() => router.push('/onboarding/step/1')}
          className="inline-flex items-center gap-2 rounded-lg border px-6 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Next: Academics
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
