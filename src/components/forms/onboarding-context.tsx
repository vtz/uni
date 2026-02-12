'use client';

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from 'react';
import type { Step1Data, Step2Data, Step3Data } from '@/lib/validators/onboarding';

interface OnboardingState {
  step1: Partial<Step1Data>;
  step2: Partial<Step2Data>;
  step3: Partial<Step3Data>;
  step4: Record<string, unknown>;
  step5: Record<string, unknown>;
  step6: Record<string, unknown>;
  step7: Record<string, unknown>;
  step8: Record<string, unknown>;
}

interface OnboardingContextType {
  data: OnboardingState;
  updateStep: <K extends keyof OnboardingState>(step: K, values: OnboardingState[K]) => void;
  isSaving: boolean;
  setIsSaving: (saving: boolean) => void;
}

const STORAGE_KEY = 'onboarding-data';

const defaultState: OnboardingState = {
  step1: {},
  step2: {},
  step3: {},
  step4: {},
  step5: {},
  step6: {},
  step7: {},
  step8: {},
};

function loadFromStorage(): OnboardingState {
  if (typeof window === 'undefined') return defaultState;
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored) {
      return { ...defaultState, ...JSON.parse(stored) };
    }
  } catch {
    // Ignore parse errors
  }
  return defaultState;
}

function saveToStorage(state: OnboardingState) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

const OnboardingContext = createContext<OnboardingContextType | null>(null);

export function OnboardingProvider({
  children,
  initialData,
}: {
  children: ReactNode;
  initialData?: Partial<OnboardingState>;
}) {
  const [data, setData] = useState<OnboardingState>(() => {
    const stored = loadFromStorage();
    // Merge: initialData (from server) takes precedence, then stored, then defaults
    return { ...defaultState, ...stored, ...initialData };
  });
  const [isSaving, setIsSaving] = useState(false);
  const isFirstRender = useRef(true);

  // Persist to sessionStorage whenever data changes
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    saveToStorage(data);
  }, [data]);

  const updateStep = useCallback(
    <K extends keyof OnboardingState>(step: K, values: OnboardingState[K]) => {
      setData((prev) => {
        // For step3, replace entirely (arrays don't merge well with spread)
        const merged = step === 'step3' ? values : { ...prev[step], ...values };
        const next = { ...prev, [step]: merged };
        saveToStorage(next);
        return next;
      });
    },
    [],
  );

  return (
    <OnboardingContext.Provider value={{ data, updateStep, isSaving, setIsSaving }}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error('useOnboarding must be used within OnboardingProvider');
  return ctx;
}
