'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@arcadeum/ui';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { ChatAgeGate } from '../model/useChatAgeGate';
import { evaluateBirthInput, parseBirthInput } from '../lib/age';
import {
  BirthMonthYearFields,
  EMPTY_BIRTH_INPUT,
  type BirthInputValue,
} from './BirthMonthYearFields';

/**
 * Shown above the chat input when the viewer must confirm their age
 * (guests) or chat is unavailable for their age band.
 */
export function ChatAgeGateNotice({ gate }: { gate: ChatAgeGate }) {
  const { t } = useTranslation();
  const [value, setValue] = useState<BirthInputValue>(EMPTY_BIRTH_INPUT);
  const [touched, setTouched] = useState(false);

  if (gate.state === 'allowed' || gate.state === 'loading') return null;

  if (gate.state === 'blocked') {
    return (
      <p
        role="status"
        className="m-0 mb-2 rounded-xl border border-[var(--glassBorder)] bg-[var(--glassBg)] px-3 py-2 text-xs text-[var(--textSecondary)]"
        data-testid="chat-age-blocked"
      >
        {t('auth.ageGate.restricted.chat')}
      </p>
    );
  }

  const dob = parseBirthInput(value.year, value.month);
  const state = evaluateBirthInput(dob, 0);
  const error =
    touched && state === 'empty'
      ? t('auth.ageGate.required')
      : touched && state === 'invalid'
        ? t('auth.ageGate.invalid')
        : gate.submitFailed
          ? t('auth.ageGate.error')
          : null;

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (!dob || state !== 'ok') return;
    void gate.confirm(dob);
  };

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="mb-2 flex flex-col gap-3 rounded-xl border border-[var(--glassBorder)] bg-[var(--glassBg)] p-3"
      data-testid="chat-age-gate"
    >
      <div className="flex flex-col gap-1">
        <p className="m-0 text-sm font-semibold text-[var(--color)]">
          {t('auth.ageGate.guestTitle')}
        </p>
        <p className="m-0 text-xs text-[var(--textSecondary)]">
          {t('auth.ageGate.guestBody')}
        </p>
      </div>
      <BirthMonthYearFields
        value={value}
        onChange={setValue}
        disabled={gate.submitting}
        error={error}
        testIdPrefix="chat-age"
      />
      <Button
        type="submit"
        variant="primary"
        size="sm"
        loading={gate.submitting}
        disabled={gate.submitting}
        data-testid="chat-age-submit"
      >
        {t('auth.ageGate.guestSubmit')}
      </Button>
    </form>
  );
}
