'use client';

import { useId, useState, type FormEvent } from 'react';
import {
  Button,
  LockIcon,
  Modal,
  ModalContent,
  ShieldIcon,
} from '@arcadeum/ui';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { appConfig } from '@/shared/config/app-config';
import type { BirthYearMonth } from '../api';
import { evaluateBirthInput, parseBirthInput } from '../lib/age';
import {
  BirthMonthYearFields,
  EMPTY_BIRTH_INPUT,
  type BirthInputValue,
} from './BirthMonthYearFields';

interface AgeDeclarationModalProps {
  open: boolean;
  /** Minimum account age (from the user's status). */
  minimumAge: number;
  /** Account locked after an under-minimum answer. */
  locked: boolean;
  submitting: boolean;
  submitFailed: boolean;
  onSubmit: (dob: BirthYearMonth) => void;
  onSignOut: () => void;
}

/** Disabled primary actions lose their glow so they read as inactive. */
const DISABLED_PRIMARY = 'disabled:shadow-none disabled:saturate-50';

const signOutClasses =
  'mx-auto min-h-[44px] px-3 text-[13px] font-semibold text-[var(--textSecondary)] underline-offset-4 hover:text-[var(--color)] hover:underline';

/** Tinted round badge that opens the dialog. */
function PromptBadge({ tone }: { tone: 'primary' | 'danger' }) {
  const color = tone === 'danger' ? 'var(--danger)' : 'var(--primary)';
  return (
    <span
      aria-hidden
      className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--glassBorder)]"
      style={{
        color,
        backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)`,
      }}
    >
      {tone === 'danger' ? <LockIcon size={20} /> : <ShieldIcon size={20} />}
    </span>
  );
}

/**
 * One-time, non-dismissable prompt for signed-in accounts that have no
 * date of birth on file. The only ways out are answering or signing out.
 */
export function AgeDeclarationModal({
  open,
  minimumAge,
  locked,
  submitting,
  submitFailed,
  onSubmit,
  onSignOut,
}: AgeDeclarationModalProps) {
  const { t } = useTranslation();
  const titleId = useId();
  const hintId = useId();
  const [value, setValue] = useState<BirthInputValue>(EMPTY_BIRTH_INPUT);
  const appName = appConfig.appName;

  const dob = parseBirthInput(value.year, value.month);
  // The minimum is never revealed before the answer: only empty/invalid
  // inputs are flagged client-side; the backend decides the band.
  const state = evaluateBirthInput(dob, 0);
  const complete = state !== 'empty';
  const fieldError =
    state === 'invalid'
      ? t('auth.ageGate.invalid')
      : submitFailed
        ? t('auth.ageGate.error')
        : null;
  const canSubmit = state === 'ok' && !submitting;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!dob || !canSubmit) return;
    onSubmit(dob);
  };

  return (
    <Modal open={open} ariaLabelledBy={titleId}>
      <ModalContent maxWidth="420px" data-testid="age-prompt-modal">
        <div className="flex flex-col gap-5 overflow-y-auto p-6 sm:p-7">
          {locked ? (
            <>
              <div className="flex flex-col gap-3">
                <PromptBadge tone="danger" />
                <h2
                  id={titleId}
                  className="m-0 text-xl font-bold text-[var(--color)]"
                >
                  {t('auth.ageGate.lockedTitle')}
                </h2>
                <p
                  className="m-0 text-sm leading-relaxed text-[var(--textSecondary)]"
                  data-testid="age-prompt-locked"
                >
                  {t('auth.ageGate.lockedBody', { age: minimumAge, appName })}
                </p>
              </div>
              <Button
                variant="primary"
                fullWidth
                onClick={onSignOut}
                data-autofocus
                data-testid="age-prompt-sign-out"
              >
                {t('auth.ageGate.signOut')}
              </Button>
            </>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col gap-5"
            >
              <div className="flex flex-col gap-3">
                <PromptBadge tone="primary" />
                <h2
                  id={titleId}
                  className="m-0 text-xl font-bold text-[var(--color)]"
                >
                  {t('auth.ageGate.promptTitle')}
                </h2>
                <p className="m-0 text-sm leading-relaxed text-[var(--textSecondary)]">
                  {t('auth.ageGate.promptBody', { appName })}
                </p>
                <p
                  className="m-0 rounded-lg border border-[var(--glassBorder)] bg-[var(--backgroundHover)] px-3 py-2 text-xs leading-snug text-[var(--color)]"
                  data-testid="age-prompt-visibility"
                >
                  {t('auth.ageGate.promptVisibility')}
                </p>
              </div>
              <BirthMonthYearFields
                value={value}
                onChange={setValue}
                disabled={submitting}
                error={fieldError}
                testIdPrefix="age-prompt"
                hideLegend
                hideHint
                autoFocus
              />
              <div className="flex flex-col gap-2">
                <Button
                  type="submit"
                  variant="primary"
                  fullWidth
                  loading={submitting}
                  disabled={!canSubmit}
                  aria-describedby={complete ? undefined : hintId}
                  className={DISABLED_PRIMARY}
                  data-testid="age-prompt-submit"
                >
                  {submitting
                    ? t('auth.ageGate.submitting')
                    : t('auth.ageGate.submit')}
                </Button>
                {!complete && (
                  <p
                    id={hintId}
                    className="m-0 text-center text-xs text-[var(--textSecondary)]"
                    data-testid="age-prompt-hint"
                  >
                    {t('auth.ageGate.promptChooseBoth')}
                  </p>
                )}
                <button
                  type="button"
                  onClick={onSignOut}
                  disabled={submitting}
                  className={`${signOutClasses} rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--primary)] disabled:opacity-50`}
                  data-testid="age-prompt-sign-out"
                >
                  {t('auth.ageGate.signOut')}
                </button>
              </div>
              <p className="m-0 flex items-start gap-2 border-t border-[var(--glassBorder)] pt-4 text-[11px] leading-snug text-[var(--textSecondary)]">
                <span aria-hidden className="mt-px shrink-0">
                  <LockIcon size={12} />
                </span>
                {t('auth.ageGate.promptPrivacy')}
              </p>
            </form>
          )}
        </div>
      </ModalContent>
    </Modal>
  );
}
