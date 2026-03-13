'use client';

import { ClerkProvider } from '@clerk/nextjs';
import { TRPCProvider } from '@/lib/trpc/provider';
import { FeatureFlagProvider } from '@/components/feature-flags/feature-flag-provider';
import { type ReactNode } from 'react';

interface ProvidersProps {
  children: ReactNode;
  locale?: string;
}

const clerkLocalization: Record<string, Record<string, string>> = {
  'pt-BR': {
    signIn: 'Entrar',
    signUp: 'Criar conta',
  },
  es: {
    signIn: 'Iniciar sesión',
    signUp: 'Registrarse',
  },
};

export function Providers({ children, locale }: ProvidersProps) {
  return (
    <ClerkProvider
      afterSignOutUrl="/"
      localization={locale && locale !== 'en' ? clerkLocalization[locale] : undefined}
    >
      <TRPCProvider>
        <FeatureFlagProvider>{children}</FeatureFlagProvider>
      </TRPCProvider>
    </ClerkProvider>
  );
}
