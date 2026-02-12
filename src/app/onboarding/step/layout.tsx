import { OnboardingProvider } from '@/components/forms/onboarding-context';

export default function StepLayout({ children }: { children: React.ReactNode }) {
  return <OnboardingProvider>{children}</OnboardingProvider>;
}
