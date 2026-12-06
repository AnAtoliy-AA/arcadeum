# Payments and crypto compliance controls

Engineering notes for the payments, gems, ARC and tournament compliance
controls. **This is not legal advice.** Every default below is a conservative
engineering choice. The owner, with a qualified lawyer, makes the final call
on each item listed under "Owner decisions".

## Jurisdiction blocks

Two backend guards share one service (`apps/be/src/common/guards/geo-block.guard.ts`,
module `GeoBlockModule`):

| Guard              | Scope    | Applies to                                                                                                              | Rules                                                                                                                    |
| ------------------ | -------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `PaymentsGeoGuard` | payments | `POST /payments/session`, `POST /payments/subscription`, `POST /payments/gems/orders`                                   | Sanctions baseline                                                                                                       |
| `GeoBlockGuard`    | crypto   | `POST /payments/gems/orders/arc`, `POST /shop/purchase-with-wallet`, `/solana/pay/*`, `POST /solana/verify-transaction` | Sanctions baseline, plus the admin country list (`/admin/geo-block/countries`) when `geo_block_enabled`, plus VPN checks |

Paid tournament entry (entry fee above 0) runs the payments scope plus its own
region list inside `TournamentsService.register` (`TournamentEntryPolicy`).
Free tournaments are never blocked.

Blocked requests get `403 { code, message }` with `code` one of
`GEO_SANCTIONED`, `GEO_CRYPTO_RESTRICTED`, `GEO_VPN_BLOCKED`, `GEO_UNVERIFIED`,
`PAID_ENTRY_DISABLED`, `PAID_ENTRY_REGION_BLOCKED`.

### Configuration

| Setting                             | Where           | Default         | Meaning                                                                 |
| ----------------------------------- | --------------- | --------------- | ----------------------------------------------------------------------- |
| `SANCTIONED_COUNTRIES`              | env             | `CU,IR,KP,SY`   | Comprehensively sanctioned countries (ISO 3166-1)                       |
| `SANCTIONED_REGIONS`                | env             | `UA-43,UA-40`   | Sanctioned regions (ISO 3166-2): Crimea, Sevastopol                     |
| `sanctions_block_enabled`           | economy setting | `1`             | Master switch for the sanctions baseline                                |
| `geo_block_enabled`                 | economy setting | `0` (unchanged) | Enables the admin crypto country list                                   |
| `vpn_detection_enabled`             | economy setting | `0` (unchanged) | VPN/proxy blocking for crypto (needs `VPN_CHECK_API_KEY`)               |
| `geo_block_fail_closed`             | economy setting | `0`             | Reject when the location cannot be determined (default: allow)          |
| `PAID_TOURNAMENT_BLOCKED_COUNTRIES` | env             | empty           | Countries where paid tournament entry is disabled                       |
| `paid_tournament_entry_enabled`     | economy setting | `1` (unchanged) | Global switch for paid tournament entry                                 |
| `gem_to_coin_conversion_enabled`    | economy setting | `1` (unchanged) | Allows converting purchased gems into coins (coins are usable in poker) |
| `APP_NAME` / `PAYPAL_BRAND_NAME`    | env             | `Arcadeum`      | Brand shown on the PayPal checkout                                      |

`gems_allow_arcadeum` and `shop_allow_arcadeum` are not changed by these
controls.

### Known limits

- Location comes from the client IP via ip-api.com (free tier: HTTP only,
  45 requests per minute, non-commercial licence). Results are cached for
  10 minutes. A commercial provider is recommended for production.
- IP geolocation is bypassable with a VPN. It is a reasonable-effort control,
  not a guarantee. Wallet-address screening (OFAC SDN list) is a separate
  follow-up.
- The provider resolves Ukrainian oblasts, not lines of control, so Donetsk
  and Luhansk (`UA-14`, `UA-09`) are not in the default list: adding them
  would also block government-controlled areas.

## Tournaments

Tournaments can have an entry fee in coins (`entryFeeCoins`) and a prize pool
in coins (`prizePoolCoins`), plus a free-text `prizeDescription`. Coins are a
virtual currency with no cash-out, but coins can be obtained by converting
purchased gems, so paid entry is indirectly purchasable. No ARC or other
real-money prize payout code exists in the backend.

## Checkout consent, receipts and retention

**Before any real-money purchase of digital content** the buyer sees a review
step (`CheckoutConsentPanel`). It shows:

- the item and the final total with its currency
- a tax statement: "All applicable taxes are included" unless
  `NEXT_PUBLIC_PRICES_INCLUDE_TAX=false`
- the virtual-currency notice: no real-world value, no cash-out
- an **unticked, required** checkbox with the exact text agreed with the
  Refund and Withdrawal Policy: "I want my purchase delivered immediately. I
  understand that I lose my right of withdrawal once delivery starts."

Ticking the box is required to buy. There is no deferred delivery.

The backend enforces this: `POST /payments/gems/orders` and
`POST /solana/pay/create` reject requests unless `acceptImmediateDelivery` and
`acknowledgeVirtualCurrency` are both `true`. The consent is stored in
`checkout_consents` with the PayPal order id or Solana Pay session id, and it
is copied into the purchase receipt.

**ARC (crypto) payments** also need a one-time acknowledgement, stored in
`arc_risk_acknowledgements` with a version. The buyer confirms three things:
the value can drop to zero and payments are irreversible; ARC is not an
investment and nothing in the app is investment advice; and they are 18 or
older (self-declared). `POST /solana/pay/create` returns
403 `ARC_RISK_ACK_REQUIRED` until this is given, so no QR or payment request
exists before it. Bumping `ARC_RISK_VERSION` asks everyone again. The verified
18+ check comes from the MINORS lane AgePolicy (`crypto` / `purchases`
capabilities) when it lands.

**Receipts** (`purchase_receipts`) are issued for PayPal gem orders, ARC gem
packs and ARC shop items. Each one holds the seller identity
(`LEGAL_ENTITY_*` env, placeholders until set), the lines, the total and
currency, the tax flag, the consent record and the Terms of Service version the
buyer had accepted (copied from `LegalService.getTermsAcceptance`, because
`terms_acceptances` is deleted with the account). A plain-text receipt is
emailed when SMTP is configured, and the buyer can list receipts at
`GET /payments/receipts`.

**Retention**: receipts, consents and acknowledgements are kept for
`RECEIPT_RETENTION_YEARS` (default 10), including after account deletion. The
deletion flow calls `ReceiptsService.pseudonymiseUser(userId)`, which removes
`userId` and the email and keeps a keyed pseudonym. A daily cron deletes rows
once their retention period ends.

## Owner decisions

1. **Sanctions list** (`SANCTIONED_COUNTRIES`, `SANCTIONED_REGIONS`): confirm
   the baseline and whether to add Donetsk, Luhansk, Kherson and Zaporizhzhia
   occupied areas, Russia, Belarus or others.
2. **Crypto country list** (admin geo-block list + `geo_block_enabled`):
   which countries may not use ARC checkout or token features, and whether to
   turn the list on (it is off today).
3. **Fail-open vs fail-closed** (`geo_block_fail_closed`) when the location
   lookup fails.
4. **Paid tournament entry** (`paid_tournament_entry_enabled`,
   `PAID_TOURNAMENT_BLOCKED_COUNTRIES`): keep, disable globally, or disable
   per region; and whether `prizeDescription` may promise anything beyond
   coins or cosmetics.
5. **Gem to coin conversion** (`gem_to_coin_conversion_enabled`): purchased
   gems can become coins used in poker and paid tournaments (social-casino
   exposure).
6. **Geolocation provider**: replace ip-api.com with a commercial, HTTPS
   provider for production use.
7. **Prices and tax** (`NEXT_PUBLIC_PRICES_INCLUDE_TAX`, D6): sell
   tax-inclusive final prices (register for VAT/GST, for example EU OSS) or use
   a merchant of record.
8. **Retention period** (`RECEIPT_RETENTION_YEARS`, D7), and the **seller
   identity** printed on receipts (`LEGAL_ENTITY_*`, D5).
9. **ARC remedy** (D10): ARC payments cannot be returned automatically (there
   is no outbound transfer code). Choose between a gem-credit remedy and a
   manual case-by-case return.
10. **Age verification for ARC and purchases**: self-declaration now; switch to
    the AgePolicy capabilities when the MINORS lane ships.
