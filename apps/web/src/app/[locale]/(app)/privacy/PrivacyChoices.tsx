'use client';

import { Button } from '@arcadeum/ui/components/Button/Button';
import { setCategory, useConsentAllowed, useGpc } from '@/features/consent/api';
import type { PrivacyChoicesMessages } from '@/shared/i18n/messages/legal/types';

/**
 * "Your privacy choices": opt-out of sale/sharing (CCPA/CPRA). Arcadeum does
 * not sell or share personal data today; the choice is recorded in the
 * consent store so it also blocks any future marketing use, and the Global
 * Privacy Control signal is honoured automatically.
 */
export function PrivacyChoices({ t }: { t?: PrivacyChoicesMessages }) {
  const allowed = useConsentAllowed('sale_sharing');
  const gpc = useGpc();
  const optedOut = gpc || !allowed;

  return (
    <section
      aria-labelledby="privacy-choices-title"
      className="rounded-2xl border border-[var(--glassBorder)] bg-[var(--glassBg)] p-5 sm:p-6"
      data-testid="privacy-choices"
    >
      <h2
        id="privacy-choices-title"
        className="m-0 mb-4 text-xl font-bold tracking-tight"
      >
        {t?.title ?? 'Your privacy choices'}
      </h2>
      <div className="flex flex-col gap-3 text-[15px] text-[var(--textSecondary)]">
        <p className="m-0 leading-relaxed">
          {t?.body ??
            'We do not sell your personal information or share it for cross-context behavioural advertising. You can still record your choice to opt out, which also covers any future marketing use.'}
        </p>
        {gpc ? (
          <p className="m-0 font-medium" data-testid="privacy-choices-gpc">
            {t?.gpcOn ??
              'Your browser sends a Global Privacy Control signal. We treat it as an opt-out.'}
          </p>
        ) : null}
        <p className="m-0 font-medium" role="status" aria-live="polite">
          {optedOut
            ? (t?.optedOut ??
              'You have opted out of the sale and sharing of your personal information.')
            : (t?.notOptedOut ??
              'You have not opted out. Nothing is sold or shared either way.')}
        </p>
        {!optedOut ? (
          <div>
            <Button
              variant="secondary"
              onClick={() => setCategory('sale_sharing', false)}
              data-testid="privacy-choices-optout"
            >
              {t?.button ?? 'Do not sell or share my personal information'}
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
