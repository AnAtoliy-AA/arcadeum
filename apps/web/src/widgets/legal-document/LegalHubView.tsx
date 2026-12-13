import Link from 'next/link';
import { Container } from '@arcadeum/ui/components/Container/Container';
import { GlassCard } from '@arcadeum/ui/components/GlassCard/GlassCard';
import { Badge } from '@arcadeum/ui/components/Badge/Badge';
import type { LegalHubMessages } from '@/shared/i18n/messages/legal/types';

export type LegalHubEntry = {
  key: keyof LegalHubMessages;
  href: string;
  /** Pre-formatted date, when the document is versioned here. */
  updated?: string;
  version?: string;
};

const fill = (text: string, values: Record<string, string>) =>
  text.replace(/\{\{(\w+)\}\}/g, (_m, k: string) => values[k] ?? '');

/** Index of all legal documents with their version and last update. */
export function LegalHubView({
  entries,
  t,
  appName,
  badge,
}: {
  entries: LegalHubEntry[];
  t?: LegalHubMessages;
  appName: string;
  badge?: string;
}) {
  return (
    <Container size="lg">
      <div className="flex flex-col gap-6 py-6" data-testid="legal-hub">
        <GlassCard className="items-center gap-3 p-6 text-center sm:p-9">
          <Badge accent="#818CF8">{badge ?? 'Legal'}</Badge>
          <h1 className="m-0 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t?.title ?? 'Legal documents'}
          </h1>
          <p className="m-0 max-w-[720px] text-[var(--textSecondary)]">
            {fill(
              t?.intro ??
                'All documents that apply when you use {{appName}}, with their current version and the date of the last update.',
              { appName },
            )}
          </p>
        </GlassCard>
        <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2">
          {entries.map((e) => (
            <li key={e.key}>
              <Link
                href={e.href}
                className="flex h-full flex-col gap-1 rounded-2xl border border-[var(--glassBorder)] bg-[var(--glassBg)] p-5 no-underline transition-colors hover:border-[var(--glassBorderStrong)]"
                data-testid={`legal-hub-${e.key}`}
              >
                <span className="text-lg font-bold text-[var(--color)]">
                  {t?.[e.key] ?? e.key}
                </span>
                {e.updated ? (
                  <span className="text-sm text-[var(--textSecondary)]">
                    {fill(t?.updated ?? 'Last updated: {{date}}', {
                      date: e.updated,
                    })}
                    {e.version
                      ? ` | ${fill(t?.version ?? 'Version {{version}}', {
                          version: e.version,
                        })}`
                      : ''}
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Container>
  );
}
