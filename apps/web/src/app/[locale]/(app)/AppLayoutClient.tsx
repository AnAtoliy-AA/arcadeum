'use client';

import dynamic from 'next/dynamic';
import { useThemeController } from '@/app/theme/ThemeContext';

// Loaded lazily: only signed-in users who have not accepted the current
// Terms version ever see it.
const TermsAcceptancePrompt = dynamic(
  () =>
    import('@/features/terms-acceptance/ui/TermsAcceptancePrompt').then(
      (m) => m.TermsAcceptancePrompt,
    ),
  { ssr: false },
);

/**
 * Client half of the (app) route-group layout. Theme state is provided by
 * AppThemeProvider in the root layout; this wrapper exists so the route
 * group keeps a stable composition point.
 */
export function AppLayoutClient({ children }: { children: React.ReactNode }) {
  useThemeController();
  return (
    <>
      {children}
      <TermsAcceptancePrompt />
    </>
  );
}
