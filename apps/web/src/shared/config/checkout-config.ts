/**
 * Checkout display settings.
 *
 * `NEXT_PUBLIC_PRICES_INCLUDE_TAX` (default true): whether listed prices are
 * final prices including applicable taxes (EU/UK consumer price rules). Set
 * to `false` only if a payment provider / merchant of record adds taxes on
 * top. Owner decision (D6: VAT registration or merchant of record).
 */
export function pricesIncludeTax(
  raw: string | undefined = process.env.NEXT_PUBLIC_PRICES_INCLUDE_TAX,
): boolean {
  return raw?.trim().toLowerCase() !== 'false';
}
