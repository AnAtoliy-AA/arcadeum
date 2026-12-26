'use client';

import { useState, useTransition } from 'react';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { CheckoutConsentPanel } from '@/features/checkout-consent';
import { buyGemsAction } from '../server/gems.actions';
import {
  resumeIntent,
  useRequireSession,
  useResumeIntent,
} from '@/features/auth-gate';

interface BuyGemsButtonProps {
  packageId: string;
  /** Shown on the review step, e.g. "Starter (550 gems)". */
  itemLabel: string;
  /** Final price formatted for the locale, e.g. "$4.99". */
  totalLabel: string;
  label?: string;
  isAuthenticated?: boolean;
}

type ErrorKey =
  | 'regionBlocked'
  | 'cryptoRestricted'
  | 'vpnBlocked'
  | 'unverified'
  | 'ageRestricted'
  | 'ageUndeclared'
  | 'riskAckRequired'
  | 'notFound'
  | 'inactive'
  | 'unavailable'
  | 'generic';

const ACTION_ERROR_TO_KEY: Record<string, ErrorKey> = {
  not_found: 'notFound',
  inactive: 'inactive',
  unavailable: 'unavailable',
  generic: 'generic',
};

/**
 * PayPal gem checkout. The first click opens the review step (total, tax
 * line, virtual-currency notice, withdrawal-waiver checkbox); the order is
 * only created after the buyer confirms it.
 */
export function BuyGemsButton({
  packageId,
  itemLabel,
  totalLabel,
  label,
  isAuthenticated = true,
}: BuyGemsButtonProps) {
  const { t } = useTranslation();
  const [isPending, startTransition] = useTransition();
  const [reviewing, setReviewing] = useState(false);
  const [errorKey, setErrorKey] = useState<ErrorKey | null>(null);
  const resume = resumeIntent('gems-paypal', packageId);
  const { isSignedIn, requireSession, promptSignIn } =
    useRequireSession(isAuthenticated);

  // Back from sign-in: reopen the review step for this package.
  useResumeIntent(
    isSignedIn,
    () => setReviewing(true),
    (intent) => intent.kind === 'gems-paypal' && intent.subjectId === packageId,
  );

  const startCheckout = () => {
    // No PayPal order without a session: sign in first.
    if (!requireSession({ resume })) return;
    setErrorKey(null);
    setReviewing(true);
  };

  const confirm = () => {
    startTransition(async () => {
      const result = await buyGemsAction({
        packageId,
        acceptImmediateDelivery: true,
        acknowledgeVirtualCurrency: true,
      });

      if (result.ok) {
        window.location.href = result.approveUrl;
        return;
      }
      if (result.error === 'unauthorized') {
        setReviewing(false);
        promptSignIn({ resume });
        return;
      }
      setErrorKey(
        result.error === 'blocked'
          ? result.blockKey
          : (ACTION_ERROR_TO_KEY[result.error] ?? 'generic'),
      );
    });
  };

  const errorMessage = errorKey ? (
    <p
      role="alert"
      data-testid={`buy-gems-error-${packageId}`}
      className="m-0 text-sm text-[var(--errorFg)]"
    >
      {t(`wallet.checkoutConsent.errors.${errorKey}`)}
    </p>
  ) : null;

  if (reviewing) {
    return (
      <div className="flex flex-col gap-3">
        <CheckoutConsentPanel
          itemLabel={itemLabel}
          totalLabel={totalLabel}
          currency="USD"
          busy={isPending}
          confirmLabel={
            isPending
              ? t('wallet.checkoutConsent.paypal.redirecting')
              : t('wallet.checkoutConsent.paypal.buy')
          }
          onConfirm={confirm}
          onCancel={() => {
            setReviewing(false);
            setErrorKey(null);
          }}
        />
        {errorMessage}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={startCheckout}
        data-testid={`buy-gems-btn-${packageId}`}
        className="w-full cursor-pointer rounded-lg border-none bg-[#0070ba] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
      >
        {label ?? t('wallet.checkoutConsent.paypal.buy')}
      </button>
      {errorMessage}
    </div>
  );
}
