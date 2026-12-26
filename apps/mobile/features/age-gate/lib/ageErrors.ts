import type { TranslationKey } from '@/lib/i18n/messages';

export type AgeErrorKind =
  'restricted' | 'undeclared' | 'belowMinimum' | 'required' | 'invalid';

export interface AgeError {
  kind: AgeErrorKind;
  minimumAge?: number;
}

const KEYS: Record<AgeErrorKind, TranslationKey> = {
  restricted: 'ageGate.errors.restricted',
  undeclared: 'ageGate.errors.undeclared',
  belowMinimum: 'ageGate.errors.belowMinimum',
  required: 'ageGate.errors.required',
  invalid: 'ageGate.errors.invalid',
};

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

/**
 * Recognise the backend age-policy errors in a parsed error body:
 * 403 `age_restricted` (+ `band`), 403 `age_below_minimum` (+ `minimumAge`),
 * 400 `age_required` and `age_invalid`. The global HttpExceptionFilter keeps
 * `message` at the top and moves the extra fields into `details`, so both
 * shapes are read.
 */
export function parseAgeError(body: unknown): AgeError | null {
  const top = asRecord(body);
  if (!top) return null;
  const details = asRecord(top.details) ?? {};
  const message =
    typeof top.message === 'string'
      ? top.message
      : typeof asRecord(top.message)?.message === 'string'
        ? (asRecord(top.message)?.message as string)
        : undefined;
  const band = details.band ?? top.band;
  const minimum = details.minimumAge ?? top.minimumAge;
  switch (message) {
    case 'age_restricted':
      return { kind: band === 'undeclared' ? 'undeclared' : 'restricted' };
    case 'age_below_minimum':
      return {
        kind: 'belowMinimum',
        minimumAge: typeof minimum === 'number' ? minimum : undefined,
      };
    case 'age_required':
      return { kind: 'required' };
    case 'age_invalid':
      return { kind: 'invalid' };
    default:
      return null;
  }
}

/** Parse a raw response text (JSON) into an age error, or null. */
export function parseAgeErrorText(text: string): AgeError | null {
  try {
    return parseAgeError(JSON.parse(text));
  } catch {
    return null;
  }
}

export function ageErrorTranslation(
  error: AgeError,
  fallbackMinimumAge: number,
): { key: TranslationKey; replacements?: Record<string, number> } {
  return {
    key: KEYS[error.kind],
    replacements:
      error.kind === 'belowMinimum'
        ? { age: error.minimumAge ?? fallbackMinimumAge }
        : undefined,
  };
}

export class AgeApiError extends Error {
  constructor(readonly ageError: AgeError) {
    super(`age_${ageError.kind}`);
    this.name = 'AgeApiError';
  }
}
