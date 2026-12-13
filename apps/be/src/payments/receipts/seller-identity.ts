import type { ConfigService } from '@nestjs/config';

/**
 * Seller identity printed on receipts. These are company-specific legal
 * facts: they MUST come from env, never from code. Unset values render as
 * an obvious placeholder so a missing setting is visible, not invented.
 */
export const SELLER_ENV_KEYS = {
  name: 'LEGAL_ENTITY_NAME',
  address: 'LEGAL_ENTITY_ADDRESS',
  registrationNumber: 'LEGAL_ENTITY_REGISTRATION_NUMBER',
  taxId: 'LEGAL_ENTITY_TAX_ID',
  contactEmail: 'LEGAL_CONTACT_EMAIL',
} as const;

export type SellerIdentity = Record<keyof typeof SELLER_ENV_KEYS, string>;

export function placeholder(envKey: string): string {
  return `[PLACEHOLDER: set ${envKey}]`;
}

export function readSellerIdentity(config: ConfigService): SellerIdentity {
  const entries = Object.entries(SELLER_ENV_KEYS).map(([field, envKey]) => {
    const value = config.get<string>(envKey)?.trim();
    return [field, value ? value : placeholder(envKey)] as const;
  });
  return Object.fromEntries(entries) as SellerIdentity;
}
