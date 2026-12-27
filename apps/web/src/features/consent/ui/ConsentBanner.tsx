'use client';

import Link from 'next/link';
import { Button } from '@arcadeum/ui';
import { cx } from '@arcadeum/ui/utils/cx';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useRoutes } from '@/shared/config/useRoutes';
import { useConsentStore } from '../model/consentStore';
import { focusMainContent } from './focus';

const TITLE_ID = 'cookie-consent-title';
const DESC_ID = 'cookie-consent-description';

/**
 * First-visit consent banner. Fixed to the viewport bottom, so it never
 * shifts page content (no CLS) and is not modal: the page stays usable.
 * Accept all and Reject all share one style so neither is nudged.
 * `pending` marks the server-rendered state before the stored choice is
 * read; it is hidden pre-paint when the head script flags a stored choice.
 */
export function ConsentBanner({ pending = false }: { pending?: boolean }) {
  const { t } = useTranslation();
  const routes = useRoutes();
  const regime = useConsentStore((s) => s.regime);
  const gpc = useConsentStore((s) => s.gpc);
  const acceptAll = useConsentStore((s) => s.acceptAll);
  const rejectAll = useConsentStore((s) => s.rejectAll);
  const openSettings = useConsentStore((s) => s.openSettings);

  const decide = (action: () => void) => {
    action();
    // The banner unmounts; keep keyboard focus at a predictable place.
    focusMainContent();
  };

  return (
    <section
      role="region"
      aria-labelledby={TITLE_ID}
      aria-describedby={DESC_ID}
      data-testid="cookie-banner"
      data-consent-pending={pending ? '' : undefined}
      className={cx(
        'fixed inset-x-0 bottom-0 z-[9000] flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none print:hidden',
        pending && '[html[data-consent-stored]_&]:hidden',
      )}
    >
      <div className="pointer-events-auto w-full max-w-3xl rounded-2xl border border-[var(--glassBorderStrong)] bg-[var(--background)] p-4 text-[var(--color)] shadow-2xl sm:p-5">
        <h2 id={TITLE_ID} className="m-0 text-base font-bold">
          {t('pages.cookieConsent.banner.title')}
        </h2>
        <div
          id={DESC_ID}
          className="mt-2 flex flex-col gap-2 text-sm leading-relaxed text-[var(--textSecondary)]"
        >
          <p className="m-0">
            {regime === 'opt-out' && !gpc
              ? t('pages.cookieConsent.banner.descriptionOptOut')
              : t('pages.cookieConsent.banner.description')}{' '}
            <Link
              href={routes.cookies}
              className="font-semibold text-[var(--color)] underline underline-offset-2 hover:text-[var(--primaryFg)]"
            >
              {t('pages.cookieConsent.banner.policyLink')}
            </Link>
          </p>
          {gpc ? (
            <p className="m-0" data-testid="cookie-banner-gpc">
              {t('pages.cookieConsent.banner.gpcNotice')}
            </p>
          ) : null}
        </div>
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Button
            variant="secondary"
            size="md"
            onClick={() => decide(rejectAll)}
            data-testid="cookie-reject-all"
          >
            {t('pages.cookieConsent.banner.rejectAll')}
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={() => decide(acceptAll)}
            data-testid="cookie-accept-all"
          >
            {t('pages.cookieConsent.banner.acceptAll')}
          </Button>
          <Button
            variant="outline"
            size="md"
            onClick={openSettings}
            aria-haspopup="dialog"
            data-testid="cookie-customize"
          >
            {t('pages.cookieConsent.banner.customize')}
          </Button>
        </div>
      </div>
    </section>
  );
}
