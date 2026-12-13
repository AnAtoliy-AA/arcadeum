import { vi } from 'vitest';

/** Resolves `wallet.*` keys from the real English messages (with {{params}}). */
export async function walletEnTranslation() {
  const { en } = await import('@/shared/i18n/messages/wallet');
  return {
    useTranslation: () => ({
      t: vi.fn((key: string, params?: Record<string, string | number>) => {
        let v: unknown = en;
        for (const p of key.replace('wallet.', '').split('.')) {
          v = (v as Record<string, unknown>)?.[p];
        }
        let out = typeof v === 'string' ? v : key;
        for (const [k, val] of Object.entries(params ?? {})) {
          out = out.replace(`{{${k}}}`, String(val));
        }
        return out;
      }),
    }),
  };
}
