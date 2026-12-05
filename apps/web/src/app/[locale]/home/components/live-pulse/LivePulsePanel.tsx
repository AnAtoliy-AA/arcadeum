import type { ReactNode } from 'react';

interface Props {
  testId: string;
  title: string;
  subtitle: string;
  /** Optional link in the panel header (e.g. "See all"). */
  action?: ReactNode;
  children: ReactNode;
}

/** Titled panel used by the live activity widget. */
export function LivePulsePanel({
  testId,
  title,
  subtitle,
  action,
  children,
}: Props) {
  return (
    <section
      data-testid={testId}
      aria-label={title}
      className="flex min-w-0 flex-col gap-3 rounded-3xl border border-[var(--glassBorder)] bg-[var(--glassBg)] p-4 sm:p-5"
    >
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="text-[16px] font-bold text-[var(--color)]">{title}</h3>
          <p className="text-[13px] text-[var(--textSecondary)]">{subtitle}</p>
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}
