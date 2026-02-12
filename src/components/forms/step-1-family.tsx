'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { step1Schema, type Step1Data } from '@/lib/validators/onboarding';
import { FormField } from './form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useOnboarding } from './onboarding-context';
import { useRouter } from 'next/navigation';
import { ArrowRight, Loader2 } from 'lucide-react';

export function Step1Family() {
  const { data, updateStep, isSaving, setIsSaving } = useOnboarding();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(step1Schema),
    defaultValues: {
      family_name: '',
      primary_language: 'en',
      parent_relationship: 'mother',
      ...data.step1,
    },
  });

  const onSubmit = async (values: Record<string, unknown>) => {
    const typed = values as Step1Data;
    setIsSaving(true);
    updateStep('step1', typed);
    // TODO: Save to Supabase
    setIsSaving(false);
    router.push('/onboarding/step/2');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Family Information</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Tell us about your family. This helps us provide culturally-aware guidance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Family Name"
          name="family_name"
          error={errors.family_name?.message}
          required
        >
          <Input id="family_name" placeholder="e.g. Silva" {...register('family_name')} />
        </FormField>

        <FormField
          label="Country of Origin"
          name="country_of_origin"
          error={errors.country_of_origin?.message}
        >
          <Input
            id="country_of_origin"
            placeholder="e.g. Brazil"
            {...register('country_of_origin')}
          />
        </FormField>
      </div>

      <FormField
        label="Preferred Language"
        name="primary_language"
        error={errors.primary_language?.message}
        required
      >
        <Select id="primary_language" {...register('primary_language')}>
          <option value="en">English</option>
          <option value="pt-BR">Português (Brasil)</option>
          <option value="es">Español</option>
        </Select>
      </FormField>

      <hr />

      <div>
        <h3 className="font-semibold">Parent / Guardian</h3>
        <p className="mt-1 text-sm text-muted-foreground">Primary contact for communications.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Full Name"
          name="parent_full_name"
          error={errors.parent_full_name?.message}
          required
        >
          <Input id="parent_full_name" placeholder="Full name" {...register('parent_full_name')} />
        </FormField>

        <FormField
          label="Relationship"
          name="parent_relationship"
          error={errors.parent_relationship?.message}
          required
        >
          <Select id="parent_relationship" {...register('parent_relationship')}>
            <option value="mother">Mother</option>
            <option value="father">Father</option>
            <option value="guardian">Guardian</option>
            <option value="stepparent">Stepparent</option>
            <option value="other">Other</option>
          </Select>
        </FormField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Email" name="parent_email" error={errors.parent_email?.message} required>
          <Input
            id="parent_email"
            type="email"
            placeholder="email@example.com"
            {...register('parent_email')}
          />
        </FormField>

        <FormField label="Phone" name="parent_phone" error={errors.parent_phone?.message}>
          <Input
            id="parent_phone"
            type="tel"
            placeholder="+1 (555) 123-4567"
            {...register('parent_phone')}
          />
        </FormField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Occupation"
          name="parent_occupation"
          error={errors.parent_occupation?.message}
        >
          <Input
            id="parent_occupation"
            placeholder="e.g. Engineer"
            {...register('parent_occupation')}
          />
        </FormField>

        <FormField
          label="Education Level"
          name="parent_education"
          error={errors.parent_education?.message}
        >
          <Select id="parent_education" {...register('parent_education')}>
            <option value="">Select...</option>
            <option value="high_school">High School</option>
            <option value="some_college">Some College</option>
            <option value="associates">Associate&apos;s Degree</option>
            <option value="bachelors">Bachelor&apos;s Degree</option>
            <option value="masters">Master&apos;s Degree</option>
            <option value="doctorate">Doctorate</option>
            <option value="professional">Professional Degree (MD, JD)</option>
          </Select>
        </FormField>
      </div>

      <FormField
        label="Alma Mater"
        name="parent_alma_mater"
        error={errors.parent_alma_mater?.message}
        hint="University attended, if any. Relevant for legacy consideration."
      >
        <Input
          id="parent_alma_mater"
          placeholder="e.g. University of Florida"
          {...register('parent_alma_mater')}
        />
      </FormField>

      <div className="flex justify-end pt-4">
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Next: Student Profile
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
