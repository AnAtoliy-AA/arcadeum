# Payments and ARC

Players buy gems with PayPal or pay with ARC (a Solana SPL token) through Solana Pay. Sign-in is required, ARC needs an adult account and a risk acknowledgement, sanctioned regions are blocked, and every purchase produces a receipt.

- [ARC payments](https://github.com/AnAtoliy-AA/arcadeum/blob/develop/docs/ARC_PAYMENTS.md): flow, price sources, configuration, staging checklist
- [Payments compliance](https://github.com/AnAtoliy-AA/arcadeum/blob/develop/docs/legal/payments-compliance.md): geo blocks, age rules, owner decisions
- Settings: [environment reference](https://github.com/AnAtoliy-AA/arcadeum/blob/develop/docs/ENVIRONMENT.md), runtime switches in the [[Admin guide|Admin-guide]] (economy page)

Native iOS and Android builds hide real-money purchases until store in-app purchases exist.

## PayPal refunds, reversals and disputes

PayPal calls `POST /payments/paypal/webhook` (set `PAYPAL_WEBHOOK_ID`; subscribe the webhook to `PAYMENT.CAPTURE.REFUNDED`, `PAYMENT.CAPTURE.REVERSED` and `CUSTOMER.DISPUTE.CREATED`). Every call is verified with PayPal's verify-webhook-signature API before anything is read; unsigned or unverifiable calls get 401 and change nothing.

For a gem purchase the server then:

- takes back the gems still in the wallet (a partial refund takes a proportional share); gems already spent are recorded as `gemsShortfall` on the purchase, never as a negative balance
- sets the purchase to `refunded` or `disputed` and marks the receipt (`refundStatus`)
- flags the account (`paymentFlaggedAt`, `paymentFlagReason`) for reversals, disputes and any shortfall
- applies each event id once, so PayPal retries are safe

Admins see these purchases at `GET /admin/payments/gem-refunds` (optional `?status=refunded|disputed`). Dispute resolution (`CUSTOMER.DISPUTE.RESOLVED`) is not automated: an admin restores gems by hand if the seller wins.
