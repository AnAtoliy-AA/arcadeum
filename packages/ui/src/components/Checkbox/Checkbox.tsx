'use client';

import { forwardRef, useId, type ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface CheckboxProps {
  /** Controlled state. Consent checkboxes must start unchecked. */
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  /** Visible label; clicking it toggles the box. */
  label: ReactNode;
  /** Optional helper text under the label, linked via aria-describedby. */
  description?: ReactNode;
  /** Error message; marks the input aria-invalid and is announced. */
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  name?: string;
  id?: string;
  testId?: string;
  className?: string;
}

/**
 * Accessible checkbox built on a native `<input type="checkbox">`, so
 * keyboard (Space), form semantics and screen readers work out of the box.
 * Use it for explicit consents (withdrawal waiver, risk acknowledgements):
 * never pre-tick them.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox(
    {
      checked,
      onCheckedChange,
      label,
      description,
      error,
      required = false,
      disabled = false,
      name,
      id,
      testId,
      className,
    },
    ref,
  ) {
    const autoId = useId();
    const inputId = id ?? `checkbox-${autoId}`;
    const descriptionId = description ? `${inputId}-description` : undefined;
    const errorId = error ? `${inputId}-error` : undefined;
    const describedBy =
      [descriptionId, errorId].filter(Boolean).join(' ') || undefined;

    return (
      <div className={cx('flex flex-col gap-1', className)}>
        <div className="flex items-start gap-3">
          <input
            ref={ref}
            id={inputId}
            name={name}
            type="checkbox"
            checked={checked}
            required={required}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            data-testid={testId}
            onChange={(event) => onCheckedChange(event.target.checked)}
            className={cx(
              'mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border accent-[var(--primary)]',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]',
              'disabled:cursor-not-allowed disabled:opacity-50',
              error ? 'border-[var(--error)]' : 'border-[var(--borderColor)]',
            )}
          />
          <label
            htmlFor={inputId}
            className={cx(
              'min-h-5 text-sm leading-5 text-[var(--color)]',
              disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer',
            )}
          >
            {label}
            {required && (
              <span aria-hidden className="ml-0.5 text-[var(--errorFg)]">
                *
              </span>
            )}
          </label>
        </div>
        {description && (
          <p
            id={descriptionId}
            className="ml-8 text-xs leading-4 text-[var(--textSecondary)]"
          >
            {description}
          </p>
        )}
        {error && (
          <p
            id={errorId}
            role="alert"
            className="ml-8 text-xs leading-4 text-[var(--errorFg)]"
          >
            {error}
          </p>
        )}
      </div>
    );
  },
);
