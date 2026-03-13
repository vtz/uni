'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { trpc } from '@/lib/trpc/client';

interface EvaluatedFlag {
  key: string;
  enabled: boolean;
  description: string;
}

interface FeatureFlagContextValue {
  flags: EvaluatedFlag[];
  isLoading: boolean;
}

const FeatureFlagContext = createContext<FeatureFlagContextValue>({
  flags: [],
  isLoading: true,
});

export function FeatureFlagProvider({ children }: { children: ReactNode }) {
  const { data, isLoading } = trpc.featureFlag.list.useQuery(undefined, {
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
  });

  return (
    <FeatureFlagContext.Provider value={{ flags: data ?? [], isLoading }}>
      {children}
    </FeatureFlagContext.Provider>
  );
}

/**
 * Returns whether a feature flag is enabled for the current user.
 * Defaults to `false` while flags are loading or if the key is not found.
 */
export function useFeatureFlag(key: string): boolean {
  const { flags } = useContext(FeatureFlagContext);
  const flag = flags.find((f) => f.key === key);
  return flag?.enabled ?? false;
}

/**
 * Returns the full feature flag context (flags array + loading state).
 */
export function useFeatureFlags() {
  return useContext(FeatureFlagContext);
}

/**
 * Conditionally renders children based on a feature flag.
 * Renders `fallback` (or nothing) when the flag is off or still loading.
 */
export function FeatureGate({
  flag,
  children,
  fallback = null,
}: {
  flag: string;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const enabled = useFeatureFlag(flag);
  return <>{enabled ? children : fallback}</>;
}
