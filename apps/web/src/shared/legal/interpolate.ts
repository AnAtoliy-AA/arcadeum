import type { LegalConfig } from '@/shared/config/legal-config';

export type LegalPlaceholderValues = Record<string, string | undefined>;

/** Builds the placeholder map used by legal documents from the config. */
export function legalPlaceholders(config: LegalConfig): LegalPlaceholderValues {
  return {
    appName: config.appName,
    legalName: config.legalName,
    legalForm: config.legalForm,
    registrationNumber: config.registrationNumber,
    register: config.register,
    vatId: config.vatId,
    address: config.address,
    representative: config.representative,
    phone: config.phone,
    email: config.supportEmail,
    supportEmail: config.supportEmail,
    privacyEmail: config.privacyEmail,
    legalEmail: config.legalEmail,
    dpoContact: config.dpoContact,
    euRepresentative: config.euRepresentative,
    ukRepresentative: config.ukRepresentative,
    supervisoryAuthority: config.supervisoryAuthority,
    governingLaw: config.governingLaw,
    minAge: String(config.minAge),
    refundDays: String(config.refundUnusedDays),
    workingHours: config.workingHours,
  };
}

/**
 * Replaces `{{name}}` tokens. Unknown or empty values are replaced with
 * `missing` so that absent company facts are visibly marked, never invented.
 */
export function interpolateLegal(
  text: string,
  values: LegalPlaceholderValues,
  missing: string,
): string {
  return text.replace(/\{\{(\w+)\}\}/g, (_m, key: string) => {
    const v = values[key];
    return v && v.trim() ? v : missing;
  });
}
