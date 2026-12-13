/**
 * Token page feature flags (server-only env, read at render time).
 *
 * `TOKEN_MARKET_DATA_ENABLED=true` shows the market cap, the price chart and
 * the trading-venue link on /token. Off by default: showing and linking a
 * token's market price can count as a regulated financial promotion (for
 * example UK FCA rules, EU MiCA marketing rules). Turning it on is an owner
 * decision after legal review.
 */
export function isTokenMarketDataEnabled(
  raw: string | undefined = process.env.TOKEN_MARKET_DATA_ENABLED,
): boolean {
  return raw?.trim().toLowerCase() === 'true';
}
