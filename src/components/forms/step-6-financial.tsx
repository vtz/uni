'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { step6Schema } from '@/lib/validators/onboarding-steps-4-6';
import { FormField } from './form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useOnboarding } from './onboarding-context';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Loader2, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

const SCHOLARSHIP_TYPES = [
  { value: 'merit', label: 'Merit-Based' },
  { value: 'need_based', label: 'Need-Based' },
  { value: 'athletic', label: 'Athletic' },
  { value: 'bright_futures', label: 'Bright Futures (FL)' },
  { value: 'community', label: 'Community Service' },
  { value: 'identity_based', label: 'Identity-Based' },
  { value: 'field_specific', label: 'Field-Specific' },
] as const;

export function Step6Financial() {
  const { data, updateStep, isSaving, setIsSaving } = useOnboarding();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(step6Schema),
    defaultValues: {
      has_florida_prepaid: false,
      willing_to_take_loans: false,
      fafsa_filed: false,
      scholarship_interests: [],
      ...data.step6,
    },
  });

  const willingLoans = watch('willing_to_take_loans');
  const hasPrepaid = watch('has_florida_prepaid');
  const selectedScholarships = watch('scholarship_interests') as string[];

  const toggleScholarship = (type: string) => {
    const current = (selectedScholarships ?? []) as string[];
    const updated = current.includes(type) ? current.filter((s) => s !== type) : [...current, type];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setValue('scholarship_interests', updated as any);
  };

  const onSubmit = async (values: Record<string, unknown>) => {
    setIsSaving(true);
    updateStep('step6', values);
    setIsSaving(false);
    router.push('/onboarding/step/7');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Financial Profile</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          This information helps us recommend financial aid opportunities and realistic school
          options.
        </p>
      </div>

      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
        <div className="flex gap-3">
          <ShieldCheck className="h-5 w-5 shrink-0 text-blue-600" />
          <div>
            <p className="text-sm font-medium text-blue-800 dark:text-blue-300">
              Your data is private
            </p>
            <p className="text-xs text-blue-600 dark:text-blue-400">
              Financial information is encrypted and never shared. It is only used to personalize
              aid recommendations.
            </p>
          </div>
        </div>
      </div>

      <FormField
        label="Household Income Range"
        name="household_income_range"
        error={errors.household_income_range?.message}
      >
        <Select id="household_income_range" {...register('household_income_range')}>
          <option value="">Prefer not to say</option>
          <option value="<50k">Under $50,000</option>
          <option value="50k-100k">$50,000 - $100,000</option>
          <option value="100k-150k">$100,000 - $150,000</option>
          <option value="150k+">$150,000+</option>
        </Select>
      </FormField>

      <div className="space-y-3">
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-input"
            {...register('has_florida_prepaid')}
          />
          <span className="text-sm">We have a Florida Prepaid plan</span>
        </label>
        {hasPrepaid && (
          <FormField label="Prepaid Plan Type" name="florida_prepaid_plan" className="ml-7">
            <Input
              placeholder="e.g. 4-Year University Plan"
              {...register('florida_prepaid_plan')}
            />
          </FormField>
        )}
      </div>

      <FormField
        label="Annual Budget for College"
        name="annual_budget"
        error={errors.annual_budget?.message}
        hint="Approximate amount your family can contribute per year"
      >
        <Input
          id="annual_budget"
          type="number"
          min="0"
          placeholder="e.g. 25000"
          {...register('annual_budget', { valueAsNumber: true })}
        />
      </FormField>

      <div className="space-y-3">
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-input"
            {...register('willing_to_take_loans')}
          />
          <span className="text-sm">Willing to consider student loans</span>
        </label>
        {willingLoans && (
          <FormField label="Maximum Total Loan Amount" name="max_loan_amount" className="ml-7">
            <Input
              type="number"
              min="0"
              placeholder="e.g. 40000"
              {...register('max_loan_amount', { valueAsNumber: true })}
            />
          </FormField>
        )}
      </div>

      <div className="space-y-3">
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-input"
            {...register('fafsa_filed')}
          />
          <span className="text-sm">FAFSA has been filed (or will be filed)</span>
        </label>
      </div>

      <div>
        <label className="text-sm font-medium">Scholarship Interests</label>
        <p className="mb-3 text-xs text-muted-foreground">
          What types of scholarships are you interested in?
        </p>
        <div className="flex flex-wrap gap-2">
          {SCHOLARSHIP_TYPES.map((type) => {
            const isSelected = selectedScholarships?.includes(type.value);
            return (
              <button
                key={type.value}
                type="button"
                onClick={() => toggleScholarship(type.value)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                  isSelected
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-input hover:bg-accent',
                )}
              >
                {type.label}
              </button>
            );
          })}
        </div>
      </div>

      <FormField
        label="Additional Notes"
        name="financial_notes"
        hint="Any other financial considerations we should know about"
      >
        <Textarea
          placeholder="e.g. Sibling also applying to college, family business, etc."
          rows={3}
          {...register('financial_notes')}
        />
      </FormField>

      <div className="flex justify-between pt-4">
        <button
          type="button"
          onClick={() => router.push('/onboarding/step/5')}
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
          Next: Preferences <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
