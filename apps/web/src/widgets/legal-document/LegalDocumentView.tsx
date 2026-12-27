import { Fragment, type ReactNode } from 'react';
import Link from 'next/link';
import { Container } from '@arcadeum/ui/components/Container/Container';
import { GlassCard } from '@arcadeum/ui/components/GlassCard/GlassCard';
import { Badge } from '@arcadeum/ui/components/Badge/Badge';
import { buildRoutes } from '@/shared/config/routes';
import type { Locale } from '@/shared/i18n';
import type { LegalDocsUiMessages } from '@/shared/i18n/messages/legal/types';
import {
  interpolateLegal,
  type LegalPlaceholderValues,
} from '@/shared/legal/interpolate';
import type {
  LegalBlock,
  LegalDocContent,
  LegalLinkTarget,
} from '@/shared/legal/types';

/** Extra section rendered by another component (e.g. owned by another team). */
export type LegalDocumentSlot = {
  /** Section id after which the slot is rendered. */
  afterId: string;
  /** Anchor id for the table of contents. */
  id: string;
  title: string;
  node: ReactNode;
};

export type LegalDocumentViewProps = {
  slots?: LegalDocumentSlot[];
  locale: Locale;
  doc: LegalDocContent;
  ui?: LegalDocsUiMessages;
  values: LegalPlaceholderValues;
  /** Pre-formatted "last updated" date. */
  updated: string;
  version: string;
  testId: string;
};

function hrefFor(target: LegalLinkTarget, locale: Locale): string {
  const r = buildRoutes(locale);
  switch (target) {
    case 'privacySettings':
      return `${r.settings}#privacy`;
    case 'accountDelete':
      return `${r.home}/account/delete`;
    default:
      return r[target];
  }
}

const fill = (
  text: string,
  ui: LegalDocsUiMessages | undefined,
  v: LegalPlaceholderValues,
) => interpolateLegal(text, v, ui?.notProvided ?? '[not yet provided]');

function Block({
  block,
  locale,
  ui,
  values,
}: {
  block: LegalBlock;
  locale: Locale;
  ui?: LegalDocsUiMessages;
  values: LegalPlaceholderValues;
}) {
  if ('p' in block) {
    return <p className="m-0 leading-relaxed">{fill(block.p, ui, values)}</p>;
  }
  if ('list' in block) {
    return (
      <ul className="m-0 flex list-disc flex-col gap-2 pl-5 leading-relaxed">
        {block.list.map((item) => (
          <li key={item}>{fill(item, ui, values)}</li>
        ))}
      </ul>
    );
  }
  if ('note' in block) {
    return (
      <p className="m-0 rounded-xl border border-[var(--glassBorder)] bg-[var(--backgroundHover)] p-4 font-medium leading-relaxed">
        {fill(block.note, ui, values)}
      </p>
    );
  }
  return (
    <p className="m-0">
      <Link
        href={hrefFor(block.link, locale)}
        className="font-semibold text-[var(--primaryFg)] underline underline-offset-2"
      >
        {fill(block.label, ui, values)}
      </Link>
    </p>
  );
}

/**
 * Server-rendered legal document: title, version, last-updated date, table
 * of contents and numbered sections. Works without JavaScript.
 */
export function LegalDocumentView({
  locale,
  doc,
  ui,
  values,
  updated,
  version,
  testId,
  slots = [],
}: LegalDocumentViewProps) {
  const slotsAfter = (id: string) => slots.filter((x) => x.afterId === id);
  const tocItems = doc.sections.flatMap((s) => [
    { id: s.id, title: s.title },
    ...slotsAfter(s.id).map((x) => ({ id: x.id, title: x.title })),
  ]);
  return (
    <Container size="lg">
      <article
        className="flex flex-col gap-8 py-6 text-[var(--color)]"
        data-testid={testId}
        lang={locale === 'by' ? 'be' : locale}
      >
        <GlassCard className="items-center gap-3 p-6 text-center sm:p-9">
          <Badge accent="#818CF8">{ui?.badge ?? 'Legal'}</Badge>
          <h1 className="m-0 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {doc.title}
          </h1>
          <p className="m-0 text-xs uppercase tracking-wider text-[var(--textSecondary)]">
            <span data-testid="legal-doc-updated">
              {fill(ui?.lastUpdated ?? 'Last updated: {{date}}', ui, {
                date: updated,
              })}
            </span>
            {' | '}
            <span data-testid="legal-doc-version">
              {fill(ui?.version ?? 'Version {{version}}', ui, { version })}
            </span>
          </p>
          <p className="m-0 max-w-[720px] text-[var(--textSecondary)]">
            {fill(doc.summary, ui, values)}
          </p>
        </GlassCard>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <nav
            aria-labelledby={`${testId}-toc`}
            className="lg:sticky lg:top-24 lg:col-span-4 xl:col-span-3"
          >
            <details
              className="rounded-2xl border border-[var(--glassBorder)] bg-[var(--glassBg)] p-4 lg:[&>summary]:pointer-events-none"
              open
            >
              <summary
                id={`${testId}-toc`}
                className="cursor-pointer text-sm font-semibold"
              >
                {ui?.onThisPage ?? 'On this page'}
              </summary>
              <ol className="mt-3 flex list-none flex-col gap-1 p-0 text-sm">
                {tocItems.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="block rounded-lg px-2 py-1.5 max-sm:py-3 text-[var(--textSecondary)] no-underline hover:bg-[var(--backgroundHover)] hover:text-[var(--color)]"
                    >
                      {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </details>
          </nav>

          <div className="flex flex-col gap-6 lg:col-span-8 xl:col-span-9">
            {doc.sections.map((s) => (
              <Fragment key={s.id}>
                <section
                  id={s.id}
                  aria-labelledby={`${s.id}-title`}
                  className="scroll-mt-24 rounded-2xl border border-[var(--glassBorder)] bg-[var(--glassBg)] p-5 sm:p-6"
                >
                  <h2
                    id={`${s.id}-title`}
                    className="m-0 mb-4 text-xl font-bold tracking-tight"
                  >
                    {s.title}
                  </h2>
                  <div className="flex flex-col gap-3 text-[15px] text-[var(--textSecondary)]">
                    {s.blocks.map((b, i) => (
                      <Block
                        key={i}
                        block={b}
                        locale={locale}
                        ui={ui}
                        values={values}
                      />
                    ))}
                  </div>
                </section>
                {slotsAfter(s.id).map((x) => (
                  <div key={x.id} id={x.id} className="scroll-mt-24">
                    {x.node}
                  </div>
                ))}
              </Fragment>
            ))}
          </div>
        </div>
      </article>
    </Container>
  );
}
