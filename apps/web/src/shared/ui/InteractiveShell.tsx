'use client';

import { type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import BrowserRegistry from '@/app/BrowserRegistry';
import { StatsReplay } from '@/shared/ui/StatsReplay';
import { RootModals } from '@/app/[locale]/RootModals';

// The pet widget (sprites, stage, modals, store) is not needed for first paint:
// load it after hydration so it stays out of every route's initial JS.
const ArcadePetCompanionWidget = dynamic(
  () =>
    import('@/features/arcade-pet/ui/ArcadePetCompanionWidget').then(
      (m) => m.ArcadePetCompanionWidget,
    ),
  { ssr: false },
);

/**
 * BrowserRegistry (socket.io) must mount on every page so notifications,
 * live stats, and real-time features work everywhere.
 *
 * StatsReplay and RootModals are lightweight — safe to keep global.
 */
export function InteractiveShell({ children }: { children: ReactNode }) {
  return (
    <BrowserRegistry>
      {children}
      <RootModals />
      <StatsReplay />
      <ArcadePetCompanionWidget />
    </BrowserRegistry>
  );
}
