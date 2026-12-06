'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Typography, Button } from '@arcadeum/ui';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { SolanaPayQR } from './SolanaPayQR';
import { useArcConfig } from '../hooks/useArcConfig';
import {
  arcErrorKey,
  isRetryableArcError,
  isUnauthorizedError,
} from '../lib/arc-errors';
import { SignInRequiredPanel, withResumeIntent } from '@/features/auth-gate';
import { getArcRiskAck } from '@/shared/api/arc-risk-ack';
import {
  ArcRiskAcknowledgementPanel,
  CheckoutConsentPanel,
} from '@/features/checkout-consent';
import { formatNumber } from '@/shared/i18n/formatters';
import { useLanguage } from '@/shared/i18n/useLanguage';

type Step =
  | 'check'
  | 'checkFailed'
  | 'risk'
  | 'consent'
  | 'qr'
  | 'confirming'
  | 'done'
  | 'signIn'
  | 'error';

interface ArcPurchaseFlowProps {
  amount: number;
  /** Delivers the goods for a confirmed payment signature. Must be idempotent. */
  deliver: (signature: string) => Promise<void>;
  successKey: 'successGems' | 'successItem';
  /** What is being bought, shown on the review step. */
  itemLabel: string;
  /** Gem package or shop item: stored with the checkout consent. */
  purpose: 'gems' | 'shop';
  subjectId: string;
  token?: string;
  onPurchased?: () => void;
  onCancel?: () => void;
  /** Resume intent (`arc:<itemId>`) restored after a sign-in round-trip. */
  resume?: string;
}

function currentPath(): string {
  if (typeof window === 'undefined') return '/';
  const { pathname, search } = window.location;
  return `${pathname}${search}`;
}

/**
 * Pay with ARC end to end: Solana Pay QR, wait for confirmation, then ask the
 * backend to deliver. The token comes from the backend config (never a copy
 * in the web bundle). A retryable failure retries the SAME signature, so the
 * user never pays twice, and a ref guard stops double submits.
 */
export function ArcPurchaseFlow({
  amount,
  deliver,
  successKey,
  itemLabel,
  purpose,
  subjectId,
  token,
  onPurchased,
  onCancel,
  resume,
}: ArcPurchaseFlowProps) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const { config, loading, error: configError } = useArcConfig();
  const [step, setStep] = useState<Step>('check');
  const [checkAttempt, setCheckAttempt] = useState(0);

  // Compliance steps run before any payment request exists: the ARC risk
  // acknowledgement (once per user) and the per-purchase consent review.
  useEffect(() => {
    let cancelled = false;
    getArcRiskAck(token)
      .then((status) => {
        if (!cancelled) setStep(status.acknowledged ? 'consent' : 'risk');
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setStep(isUnauthorizedError(err) ? 'signIn' : 'checkFailed');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [token, checkAttempt]);
  const [errorKey, setErrorKey] =
    useState<ReturnType<typeof arcErrorKey>>(null);
  const [signature, setSignature] = useState<string | null>(null);
  const inFlightRef = useRef(false);

  const run = useCallback(
    async (sig: string) => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      setSignature(sig);
      setStep('confirming');
      try {
        await deliver(sig);
        setStep('done');
        onPurchased?.();
      } catch (err) {
        if (isUnauthorizedError(err)) {
          setStep('signIn');
        } else {
          setErrorKey(arcErrorKey(err));
          setStep('error');
        }
      } finally {
        inFlightRef.current = false;
      }
    },
    [deliver, onPurchased],
  );

  if (step === 'signIn') {
    // 401 from the backend: ask to sign in, never show a payment error.
    return (
      <SignInRequiredPanel
        returnTo={withResumeIntent(currentPath(), resume ?? null)}
        reason="expired"
        onCancel={onCancel}
      />
    );
  }

  if (step === 'done') {
    return (
      <div
        className="flex flex-col items-center p-4 gap-3"
        data-testid="arc-purchase-done"
      >
        <Typography className={'text-[24px]'} variant="body">
          ✓
        </Typography>
        <Typography variant="body" alpha="high">
          {t(`wallet.arcCheckout.${successKey}`)}
        </Typography>
        <Button onClick={onCancel} variant="secondary">
          {t('wallet.arcCheckout.close')}
        </Button>
      </div>
    );
  }

  if (step === 'error') {
    // Unknown errors are retried too: delivery is idempotent per signature.
    const canRetry = errorKey === null || isRetryableArcError(errorKey);
    return (
      <div
        className="flex flex-col items-center p-4 gap-3"
        data-testid="arc-purchase-error"
        role="alert"
      >
        <Typography className={'text-[#dc2626] text-center'} variant="body">
          {errorKey
            ? t(`wallet.arcCheckout.errors.${errorKey}`)
            : t('wallet.arcCheckout.errorGeneric')}
        </Typography>
        {canRetry && signature && (
          <Button onClick={() => void run(signature)}>
            {t('wallet.arcCheckout.retry')}
          </Button>
        )}
        <Button onClick={onCancel} variant="outline">
          {t('wallet.arcCheckout.close')}
        </Button>
      </div>
    );
  }

  if (step === 'confirming') {
    return (
      <div className="flex flex-col items-center p-4" role="status">
        <Typography variant="body" alpha="high">
          {t('wallet.arcCheckout.verifying')}
        </Typography>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center p-4" role="status">
        <Typography variant="body" alpha="high">
          {t('wallet.arcCheckout.creating')}
        </Typography>
      </div>
    );
  }

  if (configError || !config?.configured || !config.mintAddress) {
    return (
      <div
        className="flex flex-col items-center p-4 gap-3"
        data-testid="arc-purchase-unavailable"
        role="alert"
      >
        <Typography className={'text-[#dc2626] text-center'} variant="body">
          {t('wallet.arcCheckout.errors.notConfigured')}
        </Typography>
        <Button onClick={onCancel} variant="secondary">
          {t('wallet.arcCheckout.close')}
        </Button>
      </div>
    );
  }

  if (step === 'check') {
    return (
      <div className="flex flex-col items-center p-4" role="status">
        <Typography variant="body" alpha="high">
          {t('wallet.checkoutConsent.arcRisk.loading')}
        </Typography>
      </div>
    );
  }

  if (step === 'checkFailed') {
    return (
      <div
        className="flex flex-col items-center p-4 gap-3"
        data-testid="arc-check-failed"
        role="alert"
      >
        <Typography className={'text-[#dc2626] text-center'} variant="body">
          {t('wallet.checkoutConsent.arcRisk.loadError')}
        </Typography>
        <Button
          onClick={() => {
            setStep('check');
            setCheckAttempt((n) => n + 1);
          }}
        >
          {t('wallet.checkoutConsent.arcRisk.retry')}
        </Button>
        <Button onClick={onCancel} variant="outline">
          {t('wallet.arcCheckout.close')}
        </Button>
      </div>
    );
  }

  if (step === 'risk') {
    return (
      <ArcRiskAcknowledgementPanel
        token={token}
        onAcknowledged={() => setStep('consent')}
        onCancel={onCancel}
      />
    );
  }

  if (step === 'consent') {
    return (
      <CheckoutConsentPanel
        itemLabel={itemLabel}
        totalLabel={formatNumber(amount, locale)}
        currency="ARC"
        showTaxLine={false}
        onConfirm={() => setStep('qr')}
        onCancel={onCancel}
      />
    );
  }

  return (
    <SolanaPayQR
      amount={amount}
      tokenAddress={config.mintAddress}
      purpose={purpose}
      subjectId={subjectId}
      token={token}
      onConfirmed={(sig) => void run(sig)}
      onCancel={onCancel}
      resume={resume}
    />
  );
}
