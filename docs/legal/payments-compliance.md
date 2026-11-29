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
