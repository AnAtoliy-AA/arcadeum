'use client';

import { Button, LinkButton, LockIcon, Typography } from '@arcadeum/ui';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { buildSignInHref, rememberReturnTo } from '@/shared/lib/auth-return';
import { useSignInPromptStore } from '../store/signInPromptStore';

interface SignInRequiredPanelProps {
  /** In-app path to come back to after sign-in. */
  returnTo: string | null;
  /** Shown when the session expired mid-checkout instead of the default body. */
  reason?: 'signedOut' | 'expired';
  titleId?: string;
  onCancel?: () => void;
}

/**
 * "Sign in to continue" content: used by the global prompt dialog and inline
 * inside a checkout when the backend answers 401.
 */
export function SignInRequiredPanel({
  returnTo,
  reason = 'signedOut',
  titleId,
  onCancel,
}: SignInRequiredPanelProps) {
  const { t } = useTranslation();
  const href = buildSignInHref(returnTo);

  return (
    <div
      className="flex flex-col items-center gap-4 p-2 text-center"
      data-testid="sign-in-required"
    >
      <span
        aria-hidden
        className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--glassBorder)] text-[var(--primaryFg)] bg-[color-mix(in_srgb,var(--primary)_14%,transparent)]"
      >
        <LockIcon size={20} />
      </span>
      <Typography id={titleId} uiSize="xl" weight="700">
        {t('wallet.signInGate.title')}
      </Typography>
      <Typography uiSize="md" color="var(--textSecondary)">
        {reason === 'expired'
          ? t('wallet.signInGate.expiredBody')
          : t('wallet.signInGate.body')}
      </Typography>
      <div className="flex w-full flex-col items-stretch gap-2">
        <LinkButton
          href={href}
          variant="primary"
          fullWidth
          data-testid="sign-in-required-cta"
          onClick={() => {
            rememberReturnTo(returnTo);
            // Client-side navigation keeps the store: close the prompt so it
            // does not cover the sign-in form.
            useSignInPromptStore.getState().hide();
          }}
        >
          {t('wallet.signInGate.signIn')}
        </LinkButton>
        {onCancel ? (
          <Button
            variant="outline"
            fullWidth
            onClick={onCancel}
            data-testid="sign-in-required-cancel"
          >
            {t('wallet.signInGate.cancel')}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
