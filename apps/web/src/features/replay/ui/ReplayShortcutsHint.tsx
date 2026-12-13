'use client';

import type { ReactNode } from 'react';
import { useTranslation } from '@/shared/i18n/useTranslation';

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex min-w-6 items-center justify-center rounded-md border border-[var(--glassBorder)] bg-[var(--backgroundHover)] px-1.5 py-0.5 font-sans text-[11px] font-semibold text-[var(--color)]">
      {children}
    </kbd>
  );
}

/** Keyboard shortcut legend. Hidden on touch-first small screens. */
export function ReplayShortcutsHint() {
  const { t } = useTranslation();
  const rows: Array<[ReactNode, string]> = [
    [
      <>
        <Kbd>←</Kbd>
        <Kbd>→</Kbd>
      </>,
      t('games.replay.viewer.shortcutStep'),
    ],
    [<Kbd key="space">Space</Kbd>, t('games.replay.viewer.shortcutPlay')],
    [
      <>
        <Kbd>Home</Kbd>
        <Kbd>End</Kbd>
      </>,
      t('games.replay.viewer.shortcutEnds'),
    ],
  ];
  return (
    <section
      data-testid="replay-shortcuts"
      className="hidden flex-col gap-2 border-t border-[var(--glassBorder)] pt-3 sm:flex"
    >
      <h2 className="text-[12px] font-semibold uppercase tracking-wide text-[var(--textSecondary)]">
        {t('games.replay.viewer.shortcutsTitle')}
      </h2>
      <dl className="flex flex-col gap-1.5 text-[12px] text-[var(--textSecondary)]">
        {rows.map(([keys, label]) => (
          <div key={label} className="flex items-center gap-2">
            <dt className="flex shrink-0 gap-1">{keys}</dt>
            <dd>{label}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
