import { Container } from '@arcadeum/ui/components/Container/Container';
import { GlassCard } from '@arcadeum/ui/components/GlassCard/GlassCard';
import { Badge } from '@arcadeum/ui/components/Badge/Badge';
import type { LicensesPageMessages } from '@/shared/i18n/messages/legal/types';

export type ThirdPartyPackage = {
  name: string;
  version: string;
  license: string;
  homepage?: string;
};

export type LicensesViewProps = {
  packages: ThirdPartyPackage[];
  t?: LicensesPageMessages;
  locale: string;
  /** Whether the full notices file was generated for this build. */
  hasFullText: boolean;
};

const fill = (text: string, values: Record<string, string>) =>
  text.replace(/\{\{(\w+)\}\}/g, (_m, k: string) => values[k] ?? '');

/** Counts packages per licence, most common first. */
export function summarizeLicenses(
  packages: ThirdPartyPackage[],
): Array<{ license: string; count: number }> {
  const counts = new Map<string, number>();
  for (const p of packages) {
    counts.set(p.license, (counts.get(p.license) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([license, count]) => ({ license, count }))
    .sort((a, b) => b.count - a.count || a.license.localeCompare(b.license));
}

/** Server-rendered list of open-source components used by the web app. */
export function LicensesView({
  packages,
  t,
  locale,
  hasFullText,
}: LicensesViewProps) {
  const summary = summarizeLicenses(packages);
  return (
    <Container size="lg">
      <article
        className="flex flex-col gap-6 py-6 text-[var(--color)]"
        data-testid="licenses-page-wrapper"
        lang={locale === 'by' ? 'be' : locale}
      >
        <GlassCard className="items-center gap-3 p-6 text-center sm:p-9">
          <Badge accent="#818CF8">{t?.badge ?? 'Open source'}</Badge>
          <h1 className="m-0 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t?.title ?? 'Open-source licences'}
          </h1>
          <p className="m-0 max-w-[720px] text-[var(--textSecondary)]">
            {fill(
              t?.intro ??
                'The web app uses {{count}} open-source packages. We thank their authors. This list is generated from our dependencies at every build.',
              { count: String(packages.length) },
            )}
          </p>
          {hasFullText ? (
            <a
              href="/third-party-notices.txt"
              className="font-semibold text-[var(--primaryFg)] underline underline-offset-2"
              data-testid="licenses-full-text-link"
            >
              {t?.fullText ?? 'Full licence texts and notices'}
            </a>
          ) : null}
        </GlassCard>

        <section
          aria-labelledby="licenses-summary-title"
          className="rounded-2xl border border-[var(--glassBorder)] bg-[var(--glassBg)] p-5 sm:p-6"
        >
          <h2
            id="licenses-summary-title"
            className="m-0 mb-3 text-xl font-bold"
          >
            {t?.summaryTitle ?? 'Licences used'}
          </h2>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {summary.map((s) => (
              <li
                key={s.license}
                className="rounded-full border border-[var(--glassBorder)] px-3 py-1 text-sm text-[var(--textSecondary)]"
              >
                {s.license}: {s.count}
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="licenses-list-title"
          className="rounded-2xl border border-[var(--glassBorder)] bg-[var(--glassBg)] p-5 sm:p-6"
        >
          <h2 id="licenses-list-title" className="m-0 mb-3 text-xl font-bold">
            {t?.listTitle ?? 'Packages'}
          </h2>
          {packages.length === 0 ? (
            <p className="m-0 text-[var(--textSecondary)]">
              {t?.empty ?? 'The package list is not available in this build.'}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="text-[var(--textSecondary)]">
                    <th scope="col" className="py-2 pr-4 font-semibold">
                      {t?.colPackage ?? 'Package'}
                    </th>
                    <th scope="col" className="py-2 pr-4 font-semibold">
                      {t?.colVersion ?? 'Version'}
                    </th>
                    <th scope="col" className="py-2 font-semibold">
                      {t?.colLicense ?? 'Licence'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {packages.map((p) => (
                    <tr
                      key={`${p.name}@${p.version}`}
                      className="border-t border-[var(--glassBorder)]"
                    >
                      <td className="py-2 pr-4 break-all">
                        {p.homepage ? (
                          <a
                            href={p.homepage}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[var(--primaryFg)] underline-offset-2 hover:underline"
                          >
                            {p.name}
                          </a>
                        ) : (
                          p.name
                        )}
                      </td>
                      <td className="py-2 pr-4 text-[var(--textSecondary)]">
                        {p.version}
                      </td>
                      <td className="py-2 text-[var(--textSecondary)]">
                        {p.license}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </article>
    </Container>
  );
}
