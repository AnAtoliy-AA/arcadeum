import type { Metadata } from 'next';
import { GlassCard, PageTitle } from '@arcadeum/ui';
import { LinkButton } from '@arcadeum/ui/components/Button/LinkButton';
import { PageLayout } from '@arcadeum/ui/components/PageLayout/PageLayout';
import { appConfig } from '@/shared/config/app-config';
import { legalConfig } from '@/shared/config/legal-config';
import { buildRoutes } from '@/shared/config/routes';
import {
  loadDsaMessages,
  withApp,
} from '@/features/moderation/server/dsaMessages';

export const dynamic = 'force-static';
export const revalidate = 300;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { m, appName } = await loadDsaMessages(locale);
  return {
    title: m.dsa.title,
    description: withApp(m.dsa.metaDescription, appName),
  };
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-4">
      <dt className="min-w-56 text-sm font-semibold text-[var(--neutral)]">
        {label}
      </dt>
      <dd className="m-0 break-words text-sm">{value}</dd>
    </div>
  );
}

/** DSA Art. 11/12 single point of contact for authorities and users. */
export default async function DsaContactPage({ params }: Props) {
  const { locale: raw } = await params;
  const { locale, m } = await loadDsaMessages(raw);
  const routes = buildRoutes(locale);
  const dsa = appConfig.dsaContact;
  const missing = m.dsa.notProvided;

  return (
    <PageLayout>
      <div
        className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8"
        data-testid="dsa-contact-page"
      >
        <header className="flex flex-col gap-2">
          <PageTitle size="lg" gradient>
            {m.dsa.title}
          </PageTitle>
          <p className="m-0 text-sm text-[var(--neutral)]">{m.dsa.intro}</p>
        </header>

        <GlassCard className="flex flex-col gap-4 p-5">
          <dl className="m-0 flex flex-col gap-3">
            <Row label={m.dsa.emailLabel} value={dsa.email} />
            <Row
              label={m.dsa.languagesLabel}
              value={dsa.languages.join(', ')}
            />
            {dsa.responseTime ? (
              <Row label={m.dsa.responseLabel} value={dsa.responseTime} />
            ) : null}
            <Row
              label={m.dsa.providerLabel}
              value={legalConfig.legalName ?? missing}
            />
            <Row
              label={m.dsa.addressLabel}
              value={legalConfig.address ?? missing}
            />
            <Row
              label={m.dsa.representativeLabel}
              value={dsa.legalRepresentative ?? missing}
            />
          </dl>
          <a
            href={`mailto:${dsa.email}`}
            className="self-start text-sm font-semibold text-[var(--primaryFg)] underline"
            data-testid="dsa-contact-email"
          >
            {dsa.email}
          </a>
        </GlassCard>

        <section className="grid gap-4 sm:grid-cols-2">
          <GlassCard className="flex flex-col gap-2 p-5">
            <h2 className="m-0 text-base font-semibold">
              {m.dsa.authoritiesTitle}
            </h2>
            <p className="m-0 text-sm">{m.dsa.authoritiesBody}</p>
          </GlassCard>
          <GlassCard className="flex flex-col gap-2 p-5">
            <h2 className="m-0 text-base font-semibold">{m.dsa.usersTitle}</h2>
            <p className="m-0 text-sm">{m.dsa.usersBody}</p>
          </GlassCard>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <GlassCard className="flex flex-col gap-3 p-5">
            <h2 className="m-0 text-base font-semibold">{m.dsa.reportTitle}</h2>
            <p className="m-0 text-sm">{m.dsa.reportBody}</p>
            <LinkButton
              href={routes.reportContent}
              variant="primary"
              size="sm"
              data-testid="dsa-report-link"
            >
              {m.dsa.reportCta}
            </LinkButton>
          </GlassCard>
          <GlassCard className="flex flex-col gap-3 p-5">
            <h2 className="m-0 text-base font-semibold">
              {m.dsa.decisionsTitle}
            </h2>
            <p className="m-0 text-sm">{m.dsa.decisionsBody}</p>
            <LinkButton
              href={routes.moderationCenter}
              variant="secondary"
              size="sm"
            >
              {m.dsa.decisionsCta}
            </LinkButton>
          </GlassCard>
        </section>
      </div>
    </PageLayout>
  );
}
