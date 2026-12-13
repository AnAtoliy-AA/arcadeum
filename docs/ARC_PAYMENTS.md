# ARC token payments

ARC is the Arcadeum memecoin on Solana (pump.fun mint, 6 decimals). Players can
pay for gem packs and gem-priced shop items with ARC through Solana Pay.

## How it works

1. The web asks `GET /solana/config` for the mint and the pool (single source of
   truth; the web keeps no copy). `NEXT_PUBLIC_ARC_POOL_ADDRESS` still overrides
   the chart pool.
2. `GET /solana/pricing` returns the ARC/USD price with `priceStatus`
   (`ok`, `stale`, `unavailable`, `unconfigured`), `priceSource` and
   `priceAgeSeconds`. Only `ok` is quotable; anything else hides the ARC option
   and makes checkout refuse to quote.
3. `POST /solana/pay/create` creates a Solana Pay session bound to the user, with
   a random reference key. Only the configured mint is accepted.
4. The web polls `GET /solana/pay/status/:sessionId` (`pending`, `confirmed`,
   `failed`, `expired`). `confirmed` is returned only for a real ARC transfer to
   the treasury that carries the session reference. A payment that lands after
   the 10 minute window is still confirmed (`late: true`).
5. The web then calls `POST /payments/gems/orders/arc` or
   `POST /shop/purchase-with-wallet` with the signature. The backend verifies
   the transfer again, binds it to the user (wallet or Solana Pay reference),
   and claims the signature in `arc_redeemed_signatures` (unique), so one
   deposit can never pay twice (same user, other user, gems and shop).

## Who can pay and what they must accept

- **Sign-in is required** for every purchase, ARC included. Guests cannot start a checkout (the shop and gem endpoints are behind `JwtAuthGuard`).
- **18+**: ARC endpoints carry `@RequireAgeCapability('crypto')`. The minimum is `AGE_CRYPTO_MIN_AGE` (default 18) and an account that has not declared its age is restricted by default (`AGE_UNDECLARED_POLICY=restricted`).
- **Risk acknowledgement**: before the first ARC payment the user ticks three statements (`GET`/`POST /payments/arc-risk-ack`). It is stored with a wording version (`ARC_RISK_VERSION`) and must be given again after a version bump.
- **Checkout consent**: immediate-delivery and withdrawal-waiver wording is stored with the order (`CHECKOUT_TERMS_VERSION`) and repeated on the receipt.
- **Sanctions and geo blocking**: `/solana/pay/*`, `POST /payments/gems/orders/arc`, `POST /shop/purchase-with-wallet` and `POST /solana/verify-transaction` run `GeoBlockGuard`: sanctioned countries and regions (`SANCTIONED_COUNTRIES`, `SANCTIONED_REGIONS`) are always blocked while `sanctions_block_enabled` is on; an admin country list and VPN checks are optional. Details and error codes: [legal/payments-compliance.md](legal/payments-compliance.md).
- **Native apps**: real-money purchases are hidden in the iOS and Android builds (`EXPO_PUBLIC_NATIVE_PURCHASES_ENABLED`, default off) until store in-app purchases exist.

## Receipts

Every confirmed purchase (PayPal or ARC) creates a receipt, listed at `GET /payments/receipts` (API only: no web or mobile screen reads it yet). A receipt holds the seller identity, lines, amount and currency (USD cents or whole ARC tokens), whether tax is included, the waiver and virtual-currency notice timestamps and the Terms version the buyer accepted. Receipts are kept for `RECEIPT_RETENTION_YEARS` (default 10), pseudonymised when the account is deleted, and purged by a daily job. Seller identity comes from the `LEGAL_ENTITY_*` variables ([ENVIRONMENT.md](ENVIRONMENT.md)).

## Price sources

CoinGecko, then pump.fun, then GeckoTerminal (works for tokens still on the
bonding curve). Failures are negative cached (30 s), each source backs off
exponentially (429 backs off longer), the last good price is shown as `stale`
for up to 30 min but checkout refuses prices older than 5 min, and quotes that
swing more than 4x from the previous one or exceed 1000 USD are rejected.

## Configuration (apps/be)

| Variable                        | Purpose                                                                                               |
| ------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `ARCADEUM_MINT_ADDRESS`         | ARC mint. Missing or invalid disables ARC payments and logs an error at startup (no silent fallback). |
| `SOLANA_TREASURY_ADDRESS`       | Must equal the public key of `SOLANA_PRIVATE_KEY`, otherwise verification fails closed.               |
| `SOLANA_RPC_URL`                | Use a paid RPC in staging and prod.                                                                   |
| `SOLANA_RPC_FALLBACK_URLS`      | Comma separated extra RPCs tried after retries with backoff.                                          |
| `ARCADEUM_POOL_ADDRESS`         | Optional pool override for charts.                                                                    |
| `ARC_TX_MAX_AGE_SECONDS`        | Reject deposits older than this (default 1800, 0 disables).                                           |
| `ARC_PAYMENT_TOLERANCE_PERCENT` | Accept payments up to this percent below the quote (default 0, max 10).                               |

## Turning ARC checkout on

ARC checkout is gated by two economy settings (admin economy page). Both
default to off in code paths that check them and are not changed by deploys:

- `gems_allow_arcadeum` = 1 enables gem packs.
- `shop_allow_arcadeum` = 1 enables shop items.
- `arcadeum_discount_percent` is the ARC discount applied to the USD price.

## Ops status

`GET /solana/health` (admin only, read only, no secrets) reports config problems,
RPC health, mint decimals on chain vs code, price source and age, and the flag
values. The backend also logs the ARC config and the active price source on
startup.

## Staging checklist

1. Deploy, then check the backend log for `ARC config:` lines. There must be no
   `ARC config:` errors.
2. Open `/solana/health` as admin. `ok` must be true, `decimals.onChain` must be
   6, `price.status` must be `ok`, and note the `price.source`.
3. Open `/solana/pricing`. `priceStatus` is `ok` and `arcUsdPrice` is above 0.
4. Set `gems_allow_arcadeum` (and optionally `shop_allow_arcadeum`) to 1 for the
   test only.
5. Buy the smallest gem pack with ARC from a test wallet: scan the QR, send the
   exact amount, and watch the status go pending, confirmed, then gems appear.
6. Re-submit the same signature (replay): it must not credit again, and it must
   not unlock a shop item either.
7. Turn the flags back to the intended values.
