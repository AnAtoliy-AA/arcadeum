# Marketing consent

Marketing email and promotional push are separate, opt-in choices (GDPR,
ePrivacy / PECR), off by default. Transactional messages (security, account,
purchases, game invitations the user enabled in notification settings) are not
affected. Not legal advice.

## API

- `GET /privacy/marketing`, `PUT /privacy/marketing` (JWT):
  `{ emailMarketing?, pushPromotions? }`. Each change stores its timestamp
  (`emailMarketingUpdatedAt`, `pushPromotionsUpdatedAt`) and a history entry
  `{ channel, granted, at, source }` (last 50) as proof of consent.
- `POST /privacy/marketing/unsubscribe` `{ token }`: used by the web
  `/unsubscribe?token=...` page. Unauthenticated by design; the HMAC-signed
  token can only turn marketing email off.
- `POST /privacy/marketing/unsubscribe/one-click?token=...`: RFC 8058 one-click
  unsubscribe for mail clients.

## Rules for any marketing sender

There is no marketing email or promotional push sender yet. Any future one
must, through `MarketingConsentService`:

1. call `canSend(userId, 'email' | 'push')` and skip the user when it returns
   `false`;
2. append `emailFooter(userId)` (unsubscribe link and postal address,
   CAN-SPAM) to every marketing email;
3. send the `listUnsubscribeHeaders(userId)` headers.

## Configuration

| Env                                    | Meaning                                                                          |
| -------------------------------------- | -------------------------------------------------------------------------------- |
| `WEB_BASE_URL` / `NEXT_PUBLIC_WEB_URL` | Base of the unsubscribe page link                                                |
| `API_PUBLIC_URL`                       | Public BE URL for the one-click header (defaults to `${WEB_BASE_URL}/api`)       |
| `COMPANY_POSTAL_ADDRESS`               | Postal address in marketing emails; a clearly marked placeholder until it is set |

## Owner decisions

- The company postal address (required by CAN-SPAM).
- Whether to ask for marketing consent at sign-up (must be an unticked box).
