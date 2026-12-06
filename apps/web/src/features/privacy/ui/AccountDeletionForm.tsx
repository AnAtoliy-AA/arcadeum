'use client';

import { useId, useState, type FormEvent } from 'react';
import { Button } from '@arcadeum/ui/components/Button/Button';
import { Input } from '@arcadeum/ui/components/Input/Input';
import { TextArea } from '@arcadeum/ui/components/TextArea/TextArea';
import { FormGroup } from '@arcadeum/ui/components/FormGroup/FormGroup';
import { Notice } from '@arcadeum/ui/components/Notice/Notice';
import { formatMessage } from '@/shared/i18n';
import type { PrivacyMessages } from '@/shared/i18n/messages/privacy';
import type { RequestAccountDeletionPayload } from '../api/accountDeletionApi';
import type { DeletionErrorCode } from '../lib/errorCode';

export interface AccountDeletionFormProps {
  copy: PrivacyMessages['deletePage'];
  username: string;
  submitting: boolean;
  error: DeletionErrorCode | 'generic' | null;
  onSubmit: (payload: RequestAccountDeletionPayload) => void;
  onReauth: () => void;
}

export function AccountDeletionForm({
  copy,
  username,
  submitting,
  error,
  onSubmit,
  onReauth,
}: AccountDeletionFormProps) {
  const ids = useId();
  const [confirmation, setConfirmation] = useState('');
  const [password, setPassword] = useState('');
  const [reason, setReason] = useState('');
  const matches =
    confirmation.trim().toLowerCase() === username.trim().toLowerCase();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!matches || submitting) return;
    onSubmit({
      confirmation: confirmation.trim(),
      ...(password ? { password } : {}),
      ...(reason.trim() ? { reason: reason.trim() } : {}),
    });
  };

  const confirmId = `${ids}-confirm`;
  const passwordId = `${ids}-password`;
  const passwordHintId = `${ids}-password-hint`;
  const reasonId = `${ids}-reason`;

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={handleSubmit}
      noValidate
      data-testid="account-deletion-form"
    >
      <FormGroup
        label={formatMessage(copy.form.confirmLabel, { username }) ?? ''}
        htmlFor={confirmId}
        required
      >
        <Input
          id={confirmId}
          value={confirmation}
          onChange={(e) => setConfirmation(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          required
          fullWidth
          error={error === 'CONFIRMATION_MISMATCH'}
          data-testid="account-deletion-confirm"
        />
      </FormGroup>

      <FormGroup label={copy.form.passwordLabel} htmlFor={passwordId}>
        <Input
          id={passwordId}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          fullWidth
          aria-describedby={passwordHintId}
          error={error === 'INVALID_PASSWORD'}
          data-testid="account-deletion-password"
        />
        <span
          id={passwordHintId}
          className="text-[14px] text-[var(--color)] opacity-70"
        >
          {copy.form.passwordHint}
        </span>
      </FormGroup>

      <FormGroup label={copy.form.reasonLabel} htmlFor={reasonId}>
        <TextArea
          id={reasonId}
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value.slice(0, 500))}
          fullWidth
        />
      </FormGroup>

      {error && (
        <Notice tone="danger" role="alert">
          <span data-testid="account-deletion-error">{copy.errors[error]}</span>
        </Notice>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          type="submit"
          variant="danger"
          disabled={!matches || submitting}
          data-testid="account-deletion-submit"
        >
          {submitting ? copy.form.submitting : copy.form.submit}
        </Button>
        {error === 'REAUTH_REQUIRED' && (
          <Button
            type="button"
            variant="secondary"
            onClick={onReauth}
            data-testid="account-deletion-reauth"
          >
            {copy.form.reauth}
          </Button>
        )}
      </div>
    </form>
  );
}
