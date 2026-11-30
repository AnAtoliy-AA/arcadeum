/**
 * Versions of the checkout wording. Bump when the user-facing text changes
 * materially, so stored consents show which wording the buyer agreed to.
 * The ARC risk acknowledgement must be given again after a bump.
 */
export const CHECKOUT_TERMS_VERSION = '2026-11';
export const ARC_RISK_VERSION = '2026-11';

/**
 * Exact wording of the immediate-delivery / withdrawal-waiver checkbox
 * (aligned with the Refund and Withdrawal Policy). Repeated in the receipt.
 */
export const WITHDRAWAL_WAIVER_TEXT_EN =
  'I want my purchase delivered immediately. I understand that I lose my right of withdrawal once delivery starts.';

/** How long a Solana Pay checkout consent can be matched to its payment. */
export const ARC_CONSENT_MATCH_WINDOW_MS = 2 * 60 * 60 * 1000;
