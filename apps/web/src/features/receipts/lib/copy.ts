import { en } from '@/shared/i18n/messages/receipts/en';
import type { ReceiptsMessages } from '@/shared/i18n/messages/receipts';

/** Locale bundle with English as a safe fallback while messages load. */
export function receiptsCopy(
  messages: { receipts?: ReceiptsMessages } | null | undefined,
): ReceiptsMessages {
  return messages?.receipts ?? en;
}
