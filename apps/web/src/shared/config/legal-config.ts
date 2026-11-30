import { appConfig } from './app-config';

/**
 * Single source of company and legal facts shown in the legal documents
 * (Terms, Privacy Policy, Refund Policy, Legal Notice, Accessibility
 * Statement).
 *
 * Every value is read from an environment variable. Values that the owner
 * has not provided yet are `undefined` and are rendered as a clearly marked
 * placeholder ("[not yet provided]") instead of being invented.
 *
 * See docs/legal/REVIEW_NOTES.md for the owner decisions behind each field.
 */
export type LegalConfig = {
  /** Trading name shown to users. */
  appName: string;
  /** Legal name of the operator (company or individual entrepreneur). */
  legalName?: string;
  /** Legal form, e.g. "Individual entrepreneur" or "LLC". */
  legalForm?: string;
  /** Company registration / identification number. */
  registrationNumber?: string;
  /** Register or authority that issued the registration number. */
  register?: string;
  /** VAT or tax ID, if any. */
  vatId?: string;
  /** Registered postal address. */
  address?: string;
  /** Person responsible for the content (managing director, owner). */
  representative?: string;
  /** Phone number for the legal notice, if published. */
  phone?: string;
  supportEmail: string;
  privacyEmail: string;
  legalEmail: string;
  /** Data Protection Officer contact, if one is appointed. */
  dpoContact?: string;
  /** EU representative under GDPR Art. 27, if appointed. */
  euRepresentative?: string;
  /** UK representative under UK GDPR Art. 27, if appointed. */
  ukRepresentative?: string;
  /** Lead supervisory authority for privacy complaints. */
  supervisoryAuthority?: string;
  /** Country whose law governs the Terms. */
  governingLaw?: string;
  /** Minimum age to create an account. */
  minAge: number;
  /**
   * Days after purchase during which unused virtual currency is refunded on
   * request (voluntary promise on top of the law). 0 hides the promise.
   */
  refundUnusedDays: number;
  workingHours: string;
};

const trim = (value: string | undefined): string | undefined => {
  const v = value?.trim();
  return v ? v : undefined;
};

const parseRefundDays = (value: string | undefined): number => {
  const n = Number.parseInt(value ?? '', 10);
  // Default keeps the 14-day promise published before this rewrite
  // (owner decision D10).
  return Number.isFinite(n) && n >= 0 && n <= 365 ? n : 14;
};

const parseAge = (value: string | undefined): number => {
  const n = Number.parseInt(value ?? '', 10);
  // Conservative default: adults only, matching the current Terms.
  return Number.isFinite(n) && n >= 13 && n <= 21 ? n : 18;
};

export function readLegalConfig(
  env: Record<string, string | undefined> = process.env,
): LegalConfig {
  return {
    appName: appConfig.appName,
    legalName: trim(env.NEXT_PUBLIC_LEGAL_NAME) ?? trim(appConfig.legalName),
    legalForm: trim(env.NEXT_PUBLIC_LEGAL_FORM),
    registrationNumber:
      trim(env.NEXT_PUBLIC_LEGAL_REG_NUMBER) ?? trim(appConfig.idCode),
    register: trim(env.NEXT_PUBLIC_LEGAL_REGISTER),
    vatId: trim(env.NEXT_PUBLIC_LEGAL_VAT_ID),
    address: trim(env.NEXT_PUBLIC_LEGAL_ADDRESS),
    representative: trim(env.NEXT_PUBLIC_LEGAL_REPRESENTATIVE),
    phone: trim(env.NEXT_PUBLIC_LEGAL_PHONE),
    supportEmail: appConfig.supportEmail,
    privacyEmail: appConfig.privacyEmail,
    legalEmail: trim(env.NEXT_PUBLIC_LEGAL_EMAIL) ?? appConfig.supportEmail,
    dpoContact: trim(env.NEXT_PUBLIC_DPO_CONTACT),
    euRepresentative: trim(env.NEXT_PUBLIC_EU_REPRESENTATIVE),
    ukRepresentative: trim(env.NEXT_PUBLIC_UK_REPRESENTATIVE),
    supervisoryAuthority: trim(env.NEXT_PUBLIC_SUPERVISORY_AUTHORITY),
    // Kept as Georgia to match the Terms published before this rewrite.
    // Owner decision D11 in docs/legal/REVIEW_NOTES.md.
    governingLaw: trim(env.NEXT_PUBLIC_GOVERNING_LAW) ?? 'Georgia',
    minAge: parseAge(env.NEXT_PUBLIC_MIN_AGE),
    refundUnusedDays: parseRefundDays(env.NEXT_PUBLIC_REFUND_UNUSED_DAYS),
    workingHours: appConfig.workingHours,
  };
}

export const legalConfig = readLegalConfig({
  NEXT_PUBLIC_LEGAL_NAME: process.env.NEXT_PUBLIC_LEGAL_NAME,
  NEXT_PUBLIC_LEGAL_FORM: process.env.NEXT_PUBLIC_LEGAL_FORM,
  NEXT_PUBLIC_LEGAL_REG_NUMBER: process.env.NEXT_PUBLIC_LEGAL_REG_NUMBER,
  NEXT_PUBLIC_LEGAL_REGISTER: process.env.NEXT_PUBLIC_LEGAL_REGISTER,
  NEXT_PUBLIC_LEGAL_VAT_ID: process.env.NEXT_PUBLIC_LEGAL_VAT_ID,
  NEXT_PUBLIC_LEGAL_ADDRESS: process.env.NEXT_PUBLIC_LEGAL_ADDRESS,
  NEXT_PUBLIC_LEGAL_REPRESENTATIVE:
    process.env.NEXT_PUBLIC_LEGAL_REPRESENTATIVE,
  NEXT_PUBLIC_LEGAL_PHONE: process.env.NEXT_PUBLIC_LEGAL_PHONE,
  NEXT_PUBLIC_LEGAL_EMAIL: process.env.NEXT_PUBLIC_LEGAL_EMAIL,
  NEXT_PUBLIC_DPO_CONTACT: process.env.NEXT_PUBLIC_DPO_CONTACT,
  NEXT_PUBLIC_EU_REPRESENTATIVE: process.env.NEXT_PUBLIC_EU_REPRESENTATIVE,
  NEXT_PUBLIC_UK_REPRESENTATIVE: process.env.NEXT_PUBLIC_UK_REPRESENTATIVE,
  NEXT_PUBLIC_SUPERVISORY_AUTHORITY:
    process.env.NEXT_PUBLIC_SUPERVISORY_AUTHORITY,
  NEXT_PUBLIC_GOVERNING_LAW: process.env.NEXT_PUBLIC_GOVERNING_LAW,
  NEXT_PUBLIC_MIN_AGE: process.env.NEXT_PUBLIC_MIN_AGE,
  NEXT_PUBLIC_REFUND_UNUSED_DAYS: process.env.NEXT_PUBLIC_REFUND_UNUSED_DAYS,
});
