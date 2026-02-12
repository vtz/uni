'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { step5Schema } from '@/lib/validators/onboarding-steps-4-6';
import { FormField } from './form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useOnboarding } from './onboarding-context';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const IMPORTANT_FACTORS = [
  { value: 'academic_reputation', label: 'Academic Reputation' },
  { value: 'research_opportunities', label: 'Research Opportunities' },
  { value: 'campus_life', label: 'Campus Life' },
  { value: 'location', label: 'Location' },
  { value: 'cost', label: 'Cost / Value' },
  { value: 'financial_aid', label: 'Financial Aid' },
  { value: 'diversity', label: 'Diversity' },
  { value: 'athletics', label: 'Athletics' },
  { value: 'greek_life', label: 'Greek Life' },
  { value: 'study_abroad', label: 'Study Abroad' },
  { value: 'internships', label: 'Internship Opportunities' },
  { value: 'small_classes', label: 'Small Class Sizes' },
  { value: 'career_services', label: 'Career Services' },
] as const;

const POPULAR_MAJORS = [
  'Computer Science',
  'Engineering',
  'Business Administration',
  'Biology',
  'Psychology',
  'Nursing',
  'Pre-Med',
  'Communications',
  'Political Science',
  'Finance',
  'Marketing',
  'Data Science',
  'Environmental Science',
  'Architecture',
  'Education',
  'Hospitality Management',
  'Marine Biology',
];

export function Step5Interests() {
  const { data, updateStep, isSaving, setIsSaving } = useOnboarding();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(step5Schema),
    defaultValues: {
      intended_major: '',
      alternate_majors: [],
      campus_size_preference: 'no_preference' as const,
      important_factors: [],
      dream_schools: [],
      career_interests: [],
      geographic_preferences: [],
      ...data.step5,
    },
  });

  const selectedFactors = watch('important_factors') as string[];

  const toggleFactor = (factor: string) => {
    const current = (selectedFactors ?? []) as string[];
    const updated = current.includes(factor)
      ? current.filter((f) => f !== factor)
      : [...current, factor];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setValue('important_factors', updated as any);
  };

  const onSubmit = async (values: Record<string, unknown>) => {
    setIsSaving(true);
    updateStep('step5', values);
    setIsSaving(false);
    router.push('/onboarding/step/6');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Interests &amp; Goals</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          What do you want to study and what matters most to you in a university?
        </p>
      </div>

      <FormField
        label="Intended Major"
        name="intended_major"
        error={errors.intended_major?.message}
        hint="Your primary area of interest"
      >
        <Input
          id="intended_major"
          list="majors-list"
          placeholder="Start typing..."
          {...register('intended_major')}
        />
        <datalist id="majors-list">
          {POPULAR_MAJORS.map((m) => (
            <option key={m} value={m} />
          ))}
        </datalist>
      </FormField>

      <FormField
        label="Campus Size Preference"
        name="campus_size_preference"
        error={errors.campus_size_preference?.message}
      >
        <Select id="campus_size_preference" {...register('campus_size_preference')}>
          <option value="no_preference">No Preference</option>
          <option value="small">Small (&lt;5,000 students)</option>
          <option value="medium">Medium (5,000-15,000 students)</option>
          <option value="large">Large (15,000+ students)</option>
        </Select>
      </FormField>

      <div>
        <label className="text-sm font-medium">What matters most to you?</label>
        <p className="mb-3 text-xs text-muted-foreground">Select all that apply</p>
        <div className="flex flex-wrap gap-2">
          {IMPORTANT_FACTORS.map((factor) => {
            const isSelected = selectedFactors?.includes(factor.value);
            return (
              <button
                key={factor.value}
                type="button"
                onClick={() => toggleFactor(factor.value)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                  isSelected
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-input hover:bg-accent',
                )}
              >
                {factor.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <button
          type="button"
          onClick={() => router.push('/onboarding/step/4')}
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
          Next: Financial <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
