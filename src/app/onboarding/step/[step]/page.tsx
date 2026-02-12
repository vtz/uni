import { redirect } from 'next/navigation';
import { WizardProgress } from '@/components/forms/wizard-progress';
import { Step1Family } from '@/components/forms/step-1-family';
import { Step2Student } from '@/components/forms/step-2-student';
import { Step3Academic } from '@/components/forms/step-3-academic';
import { Step4Activities } from '@/components/forms/step-4-activities';
import { Step5Interests } from '@/components/forms/step-5-interests';
import { Step6Financial } from '@/components/forms/step-6-financial';
import { Step7Preferences } from '@/components/forms/step-7-preferences';
import { Step8Review } from '@/components/forms/step-8-review';

const STEP_LABELS = [
  'Family',
  'Student',
  'Academic',
  'Activities',
  'Interests',
  'Financial',
  'Preferences',
  'Review',
];

const TOTAL_STEPS = 8;

interface PageProps {
  params: Promise<{ step: string }>;
}

export default async function OnboardingStepPage({ params }: PageProps) {
  const { step: stepParam } = await params;
  const stepNumber = parseInt(stepParam, 10);

  if (isNaN(stepNumber) || stepNumber < 1 || stepNumber > TOTAL_STEPS) {
    redirect('/onboarding/step/1');
  }

  return (
    <>
      <WizardProgress currentStep={stepNumber} totalSteps={TOTAL_STEPS} labels={STEP_LABELS} />

      <div className="rounded-xl border bg-card p-6 shadow-sm sm:p-8">
        {stepNumber === 1 && <Step1Family />}
        {stepNumber === 2 && <Step2Student />}
        {stepNumber === 3 && <Step3Academic />}
        {stepNumber === 4 && <Step4Activities />}
        {stepNumber === 5 && <Step5Interests />}
        {stepNumber === 6 && <Step6Financial />}
        {stepNumber === 7 && <Step7Preferences />}
        {stepNumber === 8 && <Step8Review />}
      </div>
    </>
  );
}
