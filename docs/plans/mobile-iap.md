# Mobile in-app purchases: design for owner decision

Status: proposal. No IAP code exists. Native purchases stay hidden
(`EXPO_PUBLIC_NATIVE_PURCHASES_ENABLED` off, see
`apps/mobile/lib/purchasePolicy.ts`). Do not enable that flag to "test" this.

## Why this is needed

The iOS and Android apps hide gem packs, contributions and payment links because
the stores require their own billing for digital goods. Today gems are bought on
the web through PayPal (and ARC, see `docs/ARC_PAYMENTS.md`). Without IAP the
native apps cannot sell gems at all.

## Store rules that shape the design

| Topic                           | Apple App Store                                                                                                                                                                                                           | Google Play                                                                                                                                         |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Virtual currency / gems         | Must use In-App Purchase (guideline 3.1.1). Consumable products.                                                                                                                                                          | Must use Play Billing for digital goods (Payments policy). Consumable (in-app) products.                                                            |
| Fee                             | 30%, 15% for Small Business Program (under 1M USD/yr)                                                                                                                                                                     | 30%, 15% on first 1M USD/yr (and 15% on subscriptions)                                                                                              |
| Buying outside the app          | US storefront: link-outs to web purchase allowed since 2025 court ruling (no Apple commission today, subject to change). Other regions: not allowed, except EU/other regional entitlements with their own fees and rules. | Link-outs and alternative billing exist only under specific programs (US external offers, EEA, South Korea, India) with reporting and reduced fees. |
| Currency that can be cashed out | Gems must not be convertible to real money or crypto inside the iOS app. ARC / crypto features must be hidden or compliant (3.1.5 crypto rules).                                                                          | Real-money gambling and crypto features have separate policy. Keep ARC/crypto out of the Play build.                                                |
| Loot boxes                      | Odds must be disclosed before purchase                                                                                                                                                                                    | Odds must be disclosed before purchase                                                                                                              |
| Restore                         | "Restore purchases" required for non-consumables and subscriptions. Not needed for consumable gems.                                                                                                                       | Same                                                                                                                                                |
| Price display                   | Use store-localized price strings. Never hardcode prices in the app.                                                                                                                                                      | Same                                                                                                                                                |
| Account deletion                | Required, already done (#1741).                                                                                                                                                                                           | Required, already done.                                                                                                                             |
| Age                             | Age rating questionnaire must match. Our 18+ account policy (#1769) fits.                                                                                                                                                 | Same                                                                                                                                                |

Apple and Google update these rules often. Re-check the current text
(App Store Review Guidelines 3.1, Play Payments policy) before building.

## Options

1. **Keep purchases web-only (today).** Zero cost, zero fees. Mobile players
   buy on the website. Weakness: in the apps we cannot even show a price or a
   link on iOS outside the US, which hurts revenue and confuses users.
2. **Store IAP for gem packs (recommended if we want mobile revenue).**
   Consumable products, one per gem pack. 15 to 30% fee. Gems bought on mobile
   are usable everywhere (same wallet), but see "Economy" below.
3. **Link-out where allowed.** US iOS and Google external offers programs: a
   button opens the web shop. Lowest fee, but region specific and rules move.
   Can be combined with option 2 per region.

Recommendation: option 2 for gem packs on both stores, with option 3 as a later
experiment for the US. Subscriptions (battle pass, if any) as auto-renewing
subscriptions in a second phase.

## Client design (Expo)

- Library: `react-native-iap` (or RevenueCat's `react-native-purchases`; RevenueCat
  removes most receipt work and gives webhooks, at a revenue-share cost).
  Needs a dev client build (not Expo Go) and EAS builds, which this lane does
  not trigger.
- Product ids: one per gem pack, e.g. `gems_100`, `gems_550`, matching the
  packs in `apps/be/src/gems`. Prices come from the store (`getProducts`).
- Flow: user taps buy (sign-in required first, so the purchase can be tied to
  an account) -> store sheet -> app sends the receipt/purchase token to the
  backend -> backend validates and credits -> app calls `finishTransaction`
  only after the backend confirms. Unfinished transactions are retried on
  next launch (handles crashes and offline).
- UI: keep the existing gem shop screens, swap the PayPal button for the store
  button on native, keep the gold `play`-style primary button, show the
  store-localized price, odds disclosure where relevant, and the age gate
  check before opening the sheet.

## Backend design

Today `payments` creates PayPal sessions and `gems/gem-purchases` creates and
finalizes orders (`POST /payments/gems/orders`, `/:orderId/finalize`).
Proposed additions, all behind a feature flag:

- `POST /payments/iap/apple/verify` and `POST /payments/iap/google/verify`
  (JwtAuthGuard, class-validator DTOs, age capability guard like web checkout).
  Body: product id plus the store receipt (Apple: signed transaction JWS from
  StoreKit 2; Google: purchase token).
- Validation:
  - Apple: verify the JWS with Apple's root certificates, or call the App Store
    Server API with an API key (`ConfigService`, never `process.env`).
  - Google: call `purchases.products.get` and then `acknowledge` with a service
    account (Play Developer API).
- Idempotency: unique index on (store, transactionId / purchaseToken). A replay
  returns the existing order and never credits twice.
- Order model: reuse the gem order record with `provider: 'apple' | 'google'`,
  product id, store transaction id, price and currency as reported by the
  store, status. Credit gems through the same service that PayPal finalize uses
  so the ledger, receipts and risk checks stay in one place.
- Server notifications for refunds and chargebacks: Apple App Store Server
  Notifications V2 and Google Real-time developer notifications (Pub/Sub).
  On refund, reverse the credit (or mark the wallet negative / flag the
  account) and write an audit entry.
- Receipts and tax: store receipts replace our own PayPal receipt emails for
  these orders. The store is merchant of record for VAT/sales tax, so skip
  `payments/receipts` for them, but keep them in the order history.
- Config (documented in `docs/ENVIRONMENT.md` when built): Apple issuer id, key
  id and private key, bundle id; Google service account and package name.
  Store only in the secret manager, never in the repo.

## What changes in the payments module

- New `iap` sub-module (controller, service, DTOs, Mongoose schema for store
  transactions) next to `payments`; `PaymentsService` stays PayPal only.
- Shared crediting entry point in `gems` used by PayPal finalize, ARC and IAP.
- Admin: payment notes and the admin order list show the provider column and
  refund state.
- Tests: unit tests with recorded sandbox receipts, replay/idempotency test,
  refund notification test, age/geo guard tests.

## Economy and policy decisions needed from the owner

1. Pack prices: stores use fixed price tiers and take 15 to 30%. Do we price
   mobile packs higher, or give fewer gems per pack, or accept lower margin?
   (Not changed by this lane.)
2. Can gems bought via IAP be used in prize tournaments, converted to ARC or
   cashed out? Apple and Google generally forbid cash-out of IAP currency. Safe
   default: IAP gems are spendable only on in-game items and entry fees that do
   not pay out real money or crypto, or hide those features in the store builds.
3. ARC / crypto in the iOS and Android builds: hide wallet and conversion
   screens in store builds (recommended), or get legal sign-off per store.
4. Regions: sell IAP everywhere the stores allow, and respect the existing geo
   blocks (`GEO_*` codes) for the paid features.
5. Third-party processing: RevenueCat or our own validation. RevenueCat is
   faster to ship; own validation avoids the revenue share and a vendor.
6. Subscriptions in phase 2, yes or no.
7. Developer accounts, tax and banking forms, App Store Connect and Play
   Console product setup, and sandbox tester accounts: owner action.

## Rough plan

1. Owner decisions above.
2. Backend `iap` module with sandbox verification and idempotent crediting.
3. Mobile purchase flow behind the flag, sandbox/TestFlight and internal
   testing track.
4. Refund notifications, admin visibility, docs.
5. Store review (expect questions about gems and ARC), then enable the flag
   per platform.

Estimated effort: backend about 1 week, mobile about 1 week, plus store setup
and review time.
