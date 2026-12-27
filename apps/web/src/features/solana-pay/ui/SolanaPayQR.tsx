'use client';

import { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import { Typography, Button } from '@arcadeum/ui';
import { useTranslation } from '@/shared/i18n/useTranslation';
import {
  createSolanaPayRequest,
  getSolanaPayStatus,
  type SolanaPayRequest,
} from '@/shared/api/solana-pay';
import {
  checkoutBlockKey,
  type CheckoutBlockKey,
} from '@/features/checkout-consent';
import { SignInRequiredPanel, withResumeIntent } from '@/features/auth-gate';
import {
  arcCreateErrorKey,
  isUnauthorizedError,
  type ArcErrorKey,
} from '../lib/arc-errors';

/** Reasons where pressing "Try again" can actually help. */
const RETRYABLE_CREATE: ReadonlySet<ArcErrorKey> = new Set([
  'serviceUnavailable',
  'offline',
  'rpcUnavailable',
  'arcPriceUnavailable',
]);

function currentPath(): string {
  if (typeof window === 'undefined') return '/';
  const { pathname, search } = window.location;
  return `${pathname}${search}`;
}

interface SolanaPayQRProps {
  amount: number;
  tokenAddress: string;
  purpose: 'gems' | 'shop';
  subjectId: string;
  token?: string;
  onConfirmed: (signature: string) => void;
  onError?: (error: string) => void;
  onCancel?: () => void;
  /** Resume intent (`arc:<itemId>`) used if the session expired mid-checkout. */
  resume?: string;
}

type PayState = 'pending' | 'failed' | 'expired';

export function SolanaPayQR({
  amount,
  tokenAddress,
  purpose,
  subjectId,
  token,
  onConfirmed,
  onError,
  onCancel,
  resume,
}: SolanaPayQRProps) {
  const [request, setRequest] = useState<SolanaPayRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();
  const [error, setError] = useState(false);
  const [blockKey, setBlockKey] = useState<CheckoutBlockKey | null>(null);
  const [reasonKey, setReasonKey] = useState<ArcErrorKey | null>(null);
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const [payState, setPayState] = useState<PayState>('pending');
  const [attempt, setAttempt] = useState(0);
  const [copied, setCopied] = useState<'address' | 'amount' | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function createRequest() {
      try {
        const req = await createSolanaPayRequest(
          amount,
          tokenAddress,
          { purpose, subjectId },
          token,
        );
        if (!cancelled) {
          setRequest(req);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const unauthorized = isUnauthorizedError(err);
          setNeedsSignIn(unauthorized);
          setBlockKey(unauthorized ? null : checkoutBlockKey(err));
          setReasonKey(unauthorized ? null : arcCreateErrorKey(err));
          setError(true);
          setLoading(false);
          onError?.(unauthorized ? 'unauthorized' : 'create_failed');
        }
      }
    }

    createRequest();
    return () => {
      cancelled = true;
    };
  }, [amount, tokenAddress, purpose, subjectId, token, onError, attempt]);

  useEffect(() => {
    if (!request) return;

    let cancelled = false;
    let pollCount = 0;
    const maxPolls = 60;
    const currentRequest = request;

    async function pollStatus() {
      if (cancelled) return;
      if (pollCount >= maxPolls) {
        setPayState('expired');
        return;
      }

      try {
        const status = await getSolanaPayStatus(currentRequest.sessionId);
        if (cancelled) return;

        if (status.status === 'confirmed' && status.signature) {
          onConfirmed(status.signature);
          return;
        }

        if (status.status === 'failed') {
          setPayState('failed');
          onError?.(status.reason ?? 'failed');
          return;
        }

        if (status.status === 'expired') {
          setPayState('expired');
          onError?.('expired');
          return;
        }

        pollCount++;
        setTimeout(pollStatus, 5000);
      } catch {
        if (!cancelled) {
          pollCount++;
          setTimeout(pollStatus, 5000);
        }
      }
    }

    pollStatus();
    return () => {
      cancelled = true;
    };
  }, [request, onConfirmed, onError]);

  const retry = () => {
    setRequest(null);
    setLoading(true);
    setError(false);
    setNeedsSignIn(false);
    setReasonKey(null);
    setPayState('pending');
    setAttempt((n) => n + 1);
  };

  const copyToClipboard = useCallback(
    async (text: string, type: 'address' | 'amount') => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(type);
        setTimeout(() => setCopied(null), 2000);
      } catch {
        // fallback
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        setCopied(type);
        setTimeout(() => setCopied(null), 2000);
      }
    },
    [],
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center p-4">
        <Typography variant="body" alpha="high">
          {t('wallet.arcCheckout.creating')}
        </Typography>
      </div>
    );
  }

  if (error && needsSignIn) {
    // 401: the session is missing or expired. Never show a payment error.
    return (
      <SignInRequiredPanel
        returnTo={withResumeIntent(currentPath(), resume ?? null)}
        reason="expired"
        onCancel={onCancel}
      />
    );
  }

  if (error && blockKey) {
    // Compliance block (region, VPN, age, risk notice): retrying cannot help.
    return (
      <div
        className="flex flex-col items-center p-4 gap-3"
        role="alert"
        data-testid="arc-checkout-blocked"
      >
        <Typography className={'text-[#dc2626] text-center'} variant="body">
          {t(`wallet.checkoutConsent.errors.${blockKey}`)}
        </Typography>
        {onCancel && (
          <Button onClick={onCancel} variant="outline">
            {t('wallet.arcCheckout.cancel')}
          </Button>
        )}
      </div>
    );
  }

  if (error) {
    const canRetry = reasonKey === null || RETRYABLE_CREATE.has(reasonKey);
    return (
      <div
        className="flex flex-col items-stretch p-4 gap-3"
        role="alert"
        data-testid="arc-create-error"
      >
        <Typography
          className={'text-[var(--errorFg)] text-center'}
          variant="body"
          data-testid="arc-create-error-message"
        >
          {reasonKey
            ? t(`wallet.arcCheckout.errors.${reasonKey}`)
            : t('wallet.arcCheckout.errorCreate')}
        </Typography>
        {canRetry && (
          <Button onClick={retry} variant="primary" fullWidth>
            {t('wallet.arcCheckout.retry')}
          </Button>
        )}
        {onCancel && (
          <Button
            onClick={onCancel}
            variant={canRetry ? 'outline' : 'primary'}
            fullWidth
            data-testid="arc-create-error-cancel"
          >
            {t('wallet.arcCheckout.cancel')}
          </Button>
        )}
      </div>
    );
  }

  if (!request) return null;

  if (payState !== 'pending') {
    return (
      <div
        className="flex flex-col items-center p-4 gap-3"
        data-testid={`solana-pay-${payState}`}
        role="alert"
      >
        <Typography className={'text-[#dc2626] text-center'} variant="body">
          {payState === 'failed'
            ? t('wallet.arcCheckout.statusFailed')
            : t('wallet.arcCheckout.statusExpired')}
        </Typography>
        <Button onClick={retry} variant="primary">
          {t('wallet.arcCheckout.retry')}
        </Button>
        {onCancel && (
          <Button onClick={onCancel} variant="outline">
            {t('wallet.arcCheckout.cancel')}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div
      className="flex flex-col items-center p-4 gap-3"
      style={{ minHeight: '100%' }}
    >
      <Typography
        className={'text-[16px] font-bold'}
        variant="body"
        alpha="high"
      >
        {t('wallet.arcCheckout.title')}
      </Typography>

      <div className="flex flex-col items-center gap-1">
        <Typography variant="caption" alpha="high">
          {t('wallet.arcCheckout.amount')}
        </Typography>
        <Typography
          className={'text-[24px] font-bold text-[#22c55e]'}
          variant="body"
        >
          {request.amount} ARC
        </Typography>
      </div>

      <div className="flex flex-col p-2 bg-[white] rounded-xl items-center w-full max-w-[200px]">
        <Image
          src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(request.solanaPayUrl)}&color=000000&bgcolor=FFFFFF&format=svg`}
          alt={t('wallet.arcCheckout.qrAlt')}
          width={200}
          height={200}
          style={{ display: 'block', width: '100%', height: 'auto' }}
          unoptimized
        />
      </div>

      <div className="flex flex-col items-center gap-2 p-2 rounded-xl bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.12)] w-full">
        <Typography className={'text-[11px]'} variant="caption" alpha="high">
          {t('wallet.arcCheckout.recipient')}
        </Typography>
        <Typography
          className="text-[11px] text-[#f5f7ff]"
          style={{
            wordBreak: 'break-all',
            textAlign: 'center',
            fontFamily: 'monospace',
          }}
          variant="body"
        >
          {request.recipient}
        </Typography>
        <Button
          onClick={() => copyToClipboard(request.recipient, 'address')}
          variant="ghost"
          size="sm"
        >
          {copied === 'address'
            ? t('wallet.arcCheckout.copied')
            : t('wallet.arcCheckout.copyAddress')}
        </Button>
      </div>

      <div className="flex flex-col items-stretch gap-2 w-full">
        <Button
          className="bg-[#ab9ff2] text-white font-bold rounded-[12px]"
          onClick={() => {
            const url = `https://phantom.app/ul/${encodeURIComponent(request.solanaPayUrl)}`;
            window.open(url, '_blank');
          }}
          size="sm"
        >
          {t('wallet.arcCheckout.openPhantom')}
        </Button>
        <Button
          className="rounded-[12px]"
          onClick={() => copyToClipboard(request.solanaPayUrl, 'amount')}
          variant="secondary"
          size="sm"
        >
          {copied === 'amount'
            ? t('wallet.arcCheckout.copied')
            : t('wallet.arcCheckout.copyLink')}
        </Button>
      </div>

      <Typography
        className={'text-center text-[11px]'}
        variant="caption"
        alpha="low"
      >
        {t('wallet.arcCheckout.scanHint').replace(
          '{amount}',
          String(request.amount),
        )}
      </Typography>

      <Typography
        className={'text-center text-[12px]'}
        variant="caption"
        alpha="high"
        data-testid="solana-pay-pending"
        role="status"
      >
        {t('wallet.arcCheckout.statusPending')}
      </Typography>

      {onCancel && (
        <Button className="mt-2" onClick={onCancel} variant="ghost" size="sm">
          {t('wallet.arcCheckout.cancel')}
        </Button>
      )}
    </div>
  );
}
