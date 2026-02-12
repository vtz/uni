'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { step7Schema } from '@/lib/validators/onboarding-steps-7-8';
import { FormField } from './form-field';
import { Select } from '@/components/ui/select';
import { useOnboarding } from './onboarding-context';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Step7Preferences() {
  const { data, updateStep, isSaving, setIsSaving } = useOnboarding();
  const router = useRouter();

  const { register, handleSubmit, watch, setValue } = useForm({
    resolver: zodResolver(step7Schema),
    defaultValues: {
      preferred_university_type: [],
      preferred_setting: 'no_preference' as const,
      max_distance_from_home: 'in_state' as const,
      admission_round: 'undecided' as const,
      housing_preference: 'no_preference' as const,
      ...data.step7,
    },
  });

  const uniTypes = watch('preferred_university_type') as string[];

  const toggleType = (type: string) => {
    const current = (uniTypes ?? []) as string[];
    const updated = current.includes(type) ? current.filter((t) => t !== type) : [...current, type];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setValue('preferred_university_type', updated as any);
  };

  const onSubmit = async (values: Record<string, unknown>) => {
    setIsSaving(true);
    updateStep('step7', values);
    setIsSaving(false);
    router.push('/onboarding/step/8');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">University Preferences</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Help us narrow down the best matches for you.
        </p>
      </div>

      <div>
        <label className="text-sm font-medium">University Type</label>
        <div className="mt-2 flex gap-3">
          {['public', 'private'].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => toggleType(type)}
              className={cn(
                'rounded-lg border px-4 py-2 text-sm font-medium capitalize transition-colors',
                uniTypes?.includes(type)
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'hover:bg-accent',
              )}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <FormField label="Campus Setting" name="preferred_setting">
        <Select {...register('preferred_setting')}>
          <option value="no_preference">No Preference</option>
          <option value="urban">Urban (city)</option>
          <option value="suburban">Suburban</option>
          <option value="rural">Rural</option>
        </Select>
      </FormField>

      <FormField label="Distance from Home" name="max_distance_from_home">
        <Select {...register('max_distance_from_home')}>
          <option value="in_state">In-state only (Florida)</option>
          <option value="500mi">Within 500 miles</option>
          <option value="1000mi">Within 1000 miles</option>
          <option value="anywhere">Anywhere in the US</option>
        </Select>
      </FormField>

      <FormField
        label="Preferred Admission Round"
        name="admission_round"
        hint="Early rounds can improve chances at some schools"
      >
        <Select {...register('admission_round')}>
          <option value="undecided">Undecided</option>
          <option value="early_action">Early Action (non-binding)</option>
          <option value="early_decision">Early Decision (binding)</option>
          <option value="regular">Regular Decision</option>
          <option value="rolling">Rolling Admission</option>
        </Select>
      </FormField>

      <FormField label="Housing Preference" name="housing_preference">
        <Select {...register('housing_preference')}>
          <option value="no_preference">No Preference</option>
          <option value="on_campus">On Campus</option>
          <option value="off_campus">Off Campus</option>
          <option value="commuter">Commuter (live at home)</option>
        </Select>
      </FormField>

      <div className="flex justify-between pt-4">
        <button
          type="button"
          onClick={() => router.push('/onboarding/step/6')}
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
          Next: Final Details <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
