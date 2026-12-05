import type { ReactNode } from 'react';

interface Props {
  testId: string;
  title: string;
  subtitle: string;
  children: ReactNode;
  /** Actions pinned to the bottom of the panel. */
  footer?: ReactNode;
}

/** Titled card used by the home Activity section. */
export function ActivityPanel({
  testId,
  title,
  subtitle,
  children,
  footer,
}: Props) {
  return (
    <section
      data-testid={testId}
      aria-label={title}
      className="flex min-w-0 flex-col gap-4 rounded-3xl border border-[var(--glassBorder)] bg-[var(--glassBg)] p-4 sm:p-5"
    >
      <header className="flex flex-col gap-0.5">
        <h3 className="text-[17px] font-bold text-[var(--color)]">{title}</h3>
        <p className="text-[13px] text-[var(--textSecondary)]">{subtitle}</p>
      </header>
      <div className="flex flex-1 flex-col gap-4">{children}</div>
      {footer && (
        <div className="mt-auto flex flex-col gap-2 border-t border-[var(--glassBorder)] pt-4 sm:flex-row sm:flex-wrap sm:items-center">
          {footer}
        </div>
      )}
    </section>
  );
}

/** Pulsing placeholder rows shown while a panel loads. */
export function ActivityPanelSkeleton({
  rows,
  testId,
}: {
  rows: number;
  testId: string;
}) {
  return (
    <ul
      aria-hidden
      data-testid={testId}
      className="flex list-none flex-col gap-2 p-0"
    >
      {Array.from({ length: rows }, (_, i) => (
        <li
          key={i}
          className="h-[60px] rounded-2xl bg-[var(--backgroundHover)] motion-safe:animate-pulse"
        />
      ))}
    </ul>
  );
}
