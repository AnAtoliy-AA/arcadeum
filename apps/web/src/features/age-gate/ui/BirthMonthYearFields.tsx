'use client';

import { useId, useMemo } from 'react';
import { cx } from '@arcadeum/ui/utils/cx';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useLanguage } from '@/shared/i18n/useLanguage';
import { formatDate } from '@/shared/i18n/formatters';
import type { Locale } from '@/shared/config/locale-slugs';
import { birthYearOptions } from '../lib/age';

export interface BirthInputValue {
  /** "" until the user picks a year. Never preselected. */
  year: string;
  /** "" until the user picks a month (1-12). Never preselected. */
  month: string;
}

export const EMPTY_BIRTH_INPUT: BirthInputValue = { year: '', month: '' };

interface BirthMonthYearFieldsProps {
  value: BirthInputValue;
  onChange: (value: BirthInputValue) => void;
  disabled?: boolean;
  /** Localized error shown under the fields (and announced). */
  error?: string | null;
  /** Prefix for data-testid attributes. */
  testIdPrefix?: string;
  className?: string;
  /** Keep the legend for screen readers only (a dialog title says it). */
  hideLegend?: boolean;
  /** Hide the privacy hint (the caller shows its own note). */
  hideHint?: boolean;
  /** Mark the month select as the dialog's initial focus target. */
  autoFocus?: boolean;
}

const selectClasses =
  'h-12 w-full rounded-[14px] border bg-[var(--background)] px-3 text-[14px] text-[var(--color)] outline-none transition-[border-color] focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/40 disabled:opacity-60';

/**
 * Neutral age gate: month and year of birth with empty defaults, no hint
 * about which answer "works". Native selects give the OS picker on
 * mobile and full keyboard / screen reader support.
 */
export function BirthMonthYearFields({
  value,
  onChange,
  disabled,
  error,
  testIdPrefix = 'age-gate',
  className,
  hideLegend = false,
  hideHint = false,
  autoFocus = false,
}: BirthMonthYearFieldsProps) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const baseId = useId();
  const monthId = `${baseId}-month`;
  const yearId = `${baseId}-year`;
  const errorId = `${baseId}-error`;
  const hintId = `${baseId}-hint`;

  const months = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        value: String(i + 1),
        label: formatDate(
          new Date(Date.UTC(2000, i, 15)),
          (locale ?? 'en') as Locale,
          { month: 'long', timeZone: 'UTC' },
        ),
      })),
    [locale],
  );
  const years = useMemo(() => birthYearOptions(), []);
  const describedBy =
    [hideHint ? null : hintId, error ? errorId : null]
      .filter(Boolean)
      .join(' ') || undefined;
  const borderClass = error
    ? 'border-[var(--danger)]'
    : 'border-[var(--glassBorder)]';

  return (
    <fieldset
      className={cx('m-0 flex flex-col gap-2 border-0 p-0', className)}
      data-testid={`${testIdPrefix}-fields`}
    >
      <legend
        className={cx(
          'mb-1 p-0 text-[13px] font-semibold text-[var(--color)]',
          hideLegend && 'sr-only',
        )}
      >
        {t('auth.ageGate.legend')}
      </legend>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label
            htmlFor={monthId}
            className="text-xs text-[var(--textSecondary)]"
          >
            {t('auth.ageGate.month')}
          </label>
          <select
            id={monthId}
            className={cx(selectClasses, borderClass)}
            value={value.month}
            onChange={(e) => onChange({ ...value, month: e.target.value })}
            disabled={disabled}
            required
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={describedBy}
            autoComplete="bday-month"
            data-autofocus={autoFocus || undefined}
            data-testid={`${testIdPrefix}-month`}
          >
            <option value="">{t('auth.ageGate.monthPlaceholder')}</option>
            {months.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label
            htmlFor={yearId}
            className="text-xs text-[var(--textSecondary)]"
          >
            {t('auth.ageGate.year')}
          </label>
          <select
            id={yearId}
            className={cx(selectClasses, borderClass)}
            value={value.year}
            onChange={(e) => onChange({ ...value, year: e.target.value })}
            disabled={disabled}
            required
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={describedBy}
            autoComplete="bday-year"
            data-testid={`${testIdPrefix}-year`}
          >
            <option value="">{t('auth.ageGate.yearPlaceholder')}</option>
            {years.map((y) => (
              <option key={y} value={String(y)}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>
      {!hideHint && (
        <p id={hintId} className="m-0 text-xs text-[var(--textSecondary)]">
          {t('auth.ageGate.hint')}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="m-0 text-xs font-medium text-[var(--errorFg)]"
          data-testid={`${testIdPrefix}-error`}
        >
          {error}
        </p>
      )}
    </fieldset>
  );
}
