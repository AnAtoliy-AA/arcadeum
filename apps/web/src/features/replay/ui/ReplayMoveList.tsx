'use client';

import { useEffect, useRef } from 'react';
import { cx } from '@arcadeum/ui/utils/cx';
import type { TimelineStep } from '../lib/timeline.types';
import { useStepText } from './useStepText';

interface ReplayMoveListProps {
  steps: TimelineStep[];
  currentStep: number;
  onSelect: (step: number) => void;
  playerLabel: (id: string | null) => string;
  title: string;
}

/** Clickable list of moves; the current one is highlighted and kept in view. */
export function ReplayMoveList({
  steps,
  currentStep,
  onSelect,
  playerLabel,
  title,
}: ReplayMoveListProps) {
  const stepText = useStepText();
  const activeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [currentStep]);

  return (
    <nav aria-label={title} className="flex min-h-0 flex-col gap-2">
      <h2 className="text-[13px] font-semibold uppercase tracking-wide text-[var(--textSecondary)]">
        {title}
      </h2>
      <ol
        data-testid="replay-move-list"
        className="flex max-h-64 list-none flex-col gap-0.5 overflow-y-auto p-0 pr-1 lg:max-h-[28rem]"
      >
        {steps.map((step, index) => {
          if (index === 0) return null;
          const active = index === currentStep;
          return (
            <li key={index}>
              <button
                ref={active ? activeRef : undefined}
                type="button"
                aria-current={active ? 'step' : undefined}
                onClick={() => onSelect(index)}
                className={cx(
                  'flex w-full items-baseline gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] transition-colors duration-150 motion-reduce:transition-none',
                  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--primary)]',
                  active
                    ? 'bg-[var(--primaryTint)] text-[var(--color)]'
                    : 'text-[var(--textSecondary)] hover:bg-[var(--backgroundHover)] hover:text-[var(--color)]',
                )}
              >
                <span className="w-7 shrink-0 text-right tabular-nums opacity-70">
                  {index}.
                </span>
                <span className="min-w-0 truncate font-semibold">
                  {playerLabel(step.actorId)}
                </span>
                <span className="min-w-0 truncate">
                  {stepText(steps[index - 1] ?? null, step)}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
