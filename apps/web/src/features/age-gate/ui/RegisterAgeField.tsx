'use client';

import { useTranslation } from '@/shared/i18n/useTranslation';
import { appConfig } from '@/shared/config/app-config';
import type { RegisterAge } from '../model/useRegisterAge';
import { BirthMonthYearFields } from './BirthMonthYearFields';

interface RegisterAgeFieldProps {
  registerAge: RegisterAge;
  disabled?: boolean;
  /** Raw backend error of the sign-up request, if any. */
  serverError?: string | null;
}

/**
 * Sign-up birth month/year with the under-minimum message. The message
 * only appears after a submit (or a backend rejection), never as a hint.
 */
export function RegisterAgeField({
  registerAge,
  disabled,
  serverError,
}: RegisterAgeFieldProps) {
  const { t } = useTranslation();
  const underMinimum =
    registerAge.blocked || serverError === 'age_below_minimum';
  const error = underMinimum
    ? t('auth.ageGate.underMinimum', {
        age: registerAge.minimumAge,
        appName: appConfig.appName,
      })
    : registerAge.state === 'invalid'
      ? t('auth.ageGate.invalid')
      : null;

  return (
    <BirthMonthYearFields
      value={registerAge.value}
      onChange={registerAge.setValue}
      disabled={disabled || registerAge.blocked}
      error={error}
      testIdPrefix="auth-age"
    />
  );
}
