'use client';

import { useId, useState, type FormEvent } from 'react';
import { Button, Modal, ModalContent } from '@arcadeum/ui';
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
  const [value, setValue] = useState<BirthInputValue>(EMPTY_BIRTH_INPUT);
  const [touched, setTouched] = useState(false);
  const appName = appConfig.appName;

  const dob = parseBirthInput(value.year, value.month);
  // The minimum is never revealed before the answer: only empty/invalid
  // inputs are flagged client-side; the backend decides the band.
  const state = evaluateBirthInput(dob, 0);
  const fieldError =
    touched && state === 'empty'
      ? t('auth.ageGate.required')
      : touched && state === 'invalid'
        ? t('auth.ageGate.invalid')
        : submitFailed
          ? t('auth.ageGate.error')
          : null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (!dob || state !== 'ok' || submitting) return;
    onSubmit(dob);
  };

  return (
    <Modal open={open} ariaLabelledBy={titleId}>
      <ModalContent maxWidth="440px" data-testid="age-prompt-modal">
        <div className="flex flex-col gap-4 p-6 sm:p-8">
          {locked ? (
            <>
              <h2
                id={titleId}
                className="m-0 text-lg font-bold text-[var(--color)]"
              >
                {t('auth.ageGate.lockedTitle')}
              </h2>
              <p
                className="m-0 text-sm leading-relaxed text-[var(--textSecondary)]"
                data-testid="age-prompt-locked"
              >
                {t('auth.ageGate.lockedBody', { age: minimumAge, appName })}
              </p>
              <Button
                variant="primary"
                fullWidth
                onClick={onSignOut}
                data-testid="age-prompt-sign-out"
              >
                {t('auth.ageGate.signOut')}
              </Button>
            </>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col gap-4"
            >
              <h2
                id={titleId}
                className="m-0 text-lg font-bold text-[var(--color)]"
              >
                {t('auth.ageGate.promptTitle')}
              </h2>
              <p className="m-0 text-sm leading-relaxed text-[var(--textSecondary)]">
                {t('auth.ageGate.promptBody', { appName })}
              </p>
              <BirthMonthYearFields
                value={value}
                onChange={setValue}
                disabled={submitting}
                error={fieldError}
                testIdPrefix="age-prompt"
              />
              <div className="flex flex-col gap-2 sm:flex-row-reverse">
                <Button
                  type="submit"
                  variant="primary"
                  fullWidth
                  loading={submitting}
                  disabled={submitting}
                  data-testid="age-prompt-submit"
                >
                  {submitting
                    ? t('auth.ageGate.submitting')
                    : t('auth.ageGate.submit')}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  fullWidth
                  onClick={onSignOut}
                  disabled={submitting}
                  data-testid="age-prompt-sign-out"
                >
                  {t('auth.ageGate.signOut')}
                </Button>
              </div>
            </form>
          )}
        </div>
      </ModalContent>
    </Modal>
  );
}
