'use client';

import { Section } from '@arcadeum/ui/components/Section/Section';
import { Button } from '@arcadeum/ui/components/Button/Button';
import { LinkButton } from '@arcadeum/ui/components/Button/LinkButton';
import { Notice } from '@arcadeum/ui/components/Notice/Notice';
import { LoadingState } from '@arcadeum/ui/components/LoadingState/LoadingState';
import { ErrorState } from '@arcadeum/ui/components/ErrorState/ErrorState';
import { formatMessage, useLanguage } from '@/shared/i18n';
import { useSessionTokens } from '@/entities/session/model/useSessionTokens';
import { useRoutes } from '@/shared/config/useRoutes';
import { useAccountDeletion } from '../model/useAccountDeletion';
import { formatDate, privacyCopy } from '../lib/copy';
import { DataExportPanel } from './DataExportPanel';
import { MarketingPreferencesPanel } from './MarketingPreferencesPanel';
import { receiptsCopy } from '@/features/receipts/lib/copy';

/**
 * "Your privacy" block in Settings (anchor `#privacy`). Ties together the
 * privacy policy, account deletion and (in follow-ups) data export and
 * marketing preferences.
 */
export function PrivacySettingsSection() {
  const { locale, messages } = useLanguage();
  const copy = privacyCopy(messages);
  const receipts = receiptsCopy(messages).links;
  const routes = useRoutes();
  const { snapshot } = useSessionTokens();
  const token = snapshot.accessToken;
  const deletion = useAccountDeletion(token);

  let deletionBody: React.ReactNode;
  if (!token) {
    deletionBody = (
      <p className="text-[16px] text-[var(--color)] opacity-75">
        {copy.section.signedOut}
      </p>
    );
  } else if (deletion.loadState === 'error') {
    deletionBody = (
      <ErrorState
        message={copy.deletePage.errors.load}
        onRetry={deletion.reload}
        retryLabel={copy.deletePage.retry}
      />
    );
  } else if (deletion.loadState !== 'ready') {
    deletionBody = <LoadingState message={copy.deletePage.loading} />;
  } else if (deletion.status?.status === 'pending') {
    deletionBody = (
      <div
        className="flex flex-col gap-3"
        data-testid="privacy-deletion-pending"
      >
        <Notice tone="warning" role="status">
          <strong>{copy.deletion.pendingBadge}:</strong>{' '}
          {formatMessage(copy.deletion.pendingText, {
            date: formatDate(deletion.status.scheduledFor, locale),
          })}
        </Notice>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => void deletion.cancel()}
          disabled={deletion.submitting}
          data-testid="privacy-deletion-cancel"
        >
          {copy.deletion.cancel}
        </Button>
      </div>
    );
  } else {
    deletionBody = (
      <LinkButton
        href={`${routes.home}/account/delete`}
        variant="danger"
        size="sm"
        data-testid="privacy-deletion-open"
      >
        {copy.deletion.open}
      </LinkButton>
    );
  }

  return (
    <div id="privacy" className="scroll-mt-24">
      <Section
        title={copy.section.title}
        description={copy.section.description}
        data-testid="privacy-settings-section"
      >
        <div className="flex flex-col gap-6">
          <LinkButton href={routes.privacy} variant="secondary" size="sm">
            {copy.section.policyLink}
          </LinkButton>

          {token && (
            <div className="flex flex-col gap-3">
              <h3 className="text-[16px] font-semibold text-[var(--color)]">
                {copy.dataExport.title}
              </h3>
              <p className="text-[15px] text-[var(--color)] opacity-75">
                {copy.dataExport.summary}
              </p>
              <DataExportPanel
                token={token}
                copy={copy.dataExport}
                locale={locale}
              />
            </div>
          )}

          {token && (
            <div className="flex flex-col gap-3">
              <h3 className="text-[16px] font-semibold text-[var(--color)]">
                {copy.marketing.title}
              </h3>
              <p className="text-[15px] text-[var(--color)] opacity-75">
                {copy.marketing.summary}
              </p>
              <MarketingPreferencesPanel
                token={token}
                copy={copy.marketing}
                locale={locale}
              />
            </div>
          )}

          {token && (
            <div className="flex flex-col gap-3">
              <h3 className="text-[16px] font-semibold text-[var(--color)]">
                {receipts.privacyTitle}
              </h3>
              <p className="text-[15px] text-[var(--color)] opacity-75">
                {receipts.privacySummary}
              </p>
              <div>
                <LinkButton
                  href={routes.receipts}
                  variant="secondary"
                  size="sm"
                  data-testid="privacy-receipts-open"
                >
                  {receipts.privacyOpen}
                </LinkButton>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3">
            <h3 className="text-[16px] font-semibold text-[var(--color)]">
              {copy.deletion.title}
            </h3>
            <p className="text-[15px] text-[var(--color)] opacity-75">
              {copy.deletion.summary}
            </p>
            {deletionBody}
          </div>
        </div>
      </Section>
    </div>
  );
}
