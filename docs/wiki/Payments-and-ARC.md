# Payments and ARC

Players buy gems with PayPal or pay with ARC (a Solana SPL token) through Solana Pay. Sign-in is required, ARC needs an adult account and a risk acknowledgement, sanctioned regions are blocked, and every purchase produces a receipt.

- [ARC payments](https://github.com/AnAtoliy-AA/arcadeum/blob/develop/docs/ARC_PAYMENTS.md): flow, price sources, configuration, staging checklist
- [Payments compliance](https://github.com/AnAtoliy-AA/arcadeum/blob/develop/docs/legal/payments-compliance.md): geo blocks, age rules, owner decisions
- Settings: [environment reference](https://github.com/AnAtoliy-AA/arcadeum/blob/develop/docs/ENVIRONMENT.md), runtime switches in the [[Admin guide|Admin-guide]] (economy page)

Native iOS and Android builds hide real-money purchases until store in-app purchases exist.

## Supporter notes

`POST /payments/notes` only stores a note for a real PayPal payment: the server fetches the order (capturing it if the buyer already approved), requires `COMPLETED`, and saves the amount and currency from PayPal, ignoring the client's values. One order can carry one note (unique `transactionId`). Note text is plain text: markup characters and control characters are removed and text containing links is rejected (`payments.noteInvalid`). Unverified orders get `payments.noteUnverified`, repeats get `payments.noteAlreadyExists`.

If the production `payment_notes` collection already has duplicate `transactionId` values, remove them before deploying so the unique index can build.
