# Legal documents: review notes for the owner

> **This is engineering work, not legal advice.** The texts below were written
> in plain language by engineers to close obvious gaps. A qualified lawyer must
> review every document before you rely on it, in every market you target.

Related docs: [payments compliance](payments-compliance.md), [account deletion](../privacy/account-deletion.md), [data export](../privacy/data-export.md), [data retention](../privacy/data-retention.md), [marketing consent](../privacy/marketing-consent.md), [environment variables](../ENVIRONMENT.md) (all `NEXT_PUBLIC_LEGAL_*`, `NEXT_PUBLIC_DSA_*`, age, sanctions and retention settings).

This file lists:

1. **Owner decisions**: business or legal choices the code makes configurable,
   with the conservative default used today.
2. **Company facts**: values that must come from you. They are never invented;
   until set, the pages show "[not yet provided]".
3. **Sentences for lawyer review**: per document, by section id (the anchor in
   the page URL, for example `/en/terms#crypto`). English is the reference text;
   translations in `ru`, `es`, `fr` and `by` mirror it sentence by sentence and
   need a native-speaker legal check too.

Sources of the texts:

| Document                     | Content files                                              | Version and date                         |
| ---------------------------- | ---------------------------------------------------------- | ---------------------------------------- |
| Terms of Service             | `apps/web/src/shared/legal/docs/terms/<locale>.ts`         | `apps/web/src/shared/legal/documents.ts` |
| Refund and Withdrawal Policy | `apps/web/src/shared/legal/docs/refunds/<locale>.ts`       | same                                     |
| Legal Notice (imprint)       | `apps/web/src/shared/legal/docs/legalNotice/<locale>.ts`   | same                                     |
| Accessibility Statement      | `apps/web/src/shared/legal/docs/accessibility/<locale>.ts` | same                                     |

## 1. Company facts (set as environment variables on the web app)

All values are read in `apps/web/src/shared/config/legal-config.ts`. See
`apps/web/.env.example` for the full list.

| Variable                            | Meaning                                                   | Today                                                          |
| ----------------------------------- | --------------------------------------------------------- | -------------------------------------------------------------- |
| `NEXT_PUBLIC_LEGAL_NAME`            | Legal name of the operator                                | Default in `app-config.ts`: a Georgian individual entrepreneur |
| `NEXT_PUBLIC_LEGAL_FORM`            | Legal form (e.g. "Individual entrepreneur")               | not provided                                                   |
| `NEXT_PUBLIC_LEGAL_REG_NUMBER`      | Registration number (falls back to `NEXT_PUBLIC_ID_CODE`) | not provided                                                   |
| `NEXT_PUBLIC_LEGAL_REGISTER`        | Register that issued the number                           | not provided                                                   |
| `NEXT_PUBLIC_LEGAL_VAT_ID`          | VAT or tax ID                                             | not provided                                                   |
| `NEXT_PUBLIC_LEGAL_ADDRESS`         | Registered postal address                                 | not provided                                                   |
| `NEXT_PUBLIC_LEGAL_REPRESENTATIVE`  | Person responsible (owner, director)                      | not provided                                                   |
| `NEXT_PUBLIC_LEGAL_PHONE`           | Phone for the legal notice (optional)                     | not provided                                                   |
| `NEXT_PUBLIC_LEGAL_EMAIL`           | Address for legal notices                                 | falls back to the support email (a Gmail address)              |
| `NEXT_PUBLIC_DPO_CONTACT`           | Data Protection Officer, if appointed                     | not provided                                                   |
| `NEXT_PUBLIC_EU_REPRESENTATIVE`     | GDPR Art. 27 EU representative                            | not provided                                                   |
| `NEXT_PUBLIC_UK_REPRESENTATIVE`     | UK GDPR Art. 27 representative                            | not provided                                                   |
| `NEXT_PUBLIC_SUPERVISORY_AUTHORITY` | Lead privacy authority for complaints                     | not provided                                                   |
| `NEXT_PUBLIC_GOVERNING_LAW`         | Governing law of the Terms                                | `Georgia` (kept from the previous Terms)                       |
| `NEXT_PUBLIC_MIN_AGE`               | Fallback minimum age if `GET /age/policy` fails           | `18`                                                           |

The minimum age shown in the documents comes from the backend age policy
(`GET /age/policy`, owned by the minors workstream). The env value is only a
fallback.

## 2. Owner decisions

| ID  | Decision                                                                                              | Where it shows                              | Conservative default used now                                                                                                                                                                     |
| --- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D5  | Legal entity, address, registration and VAT details                                                   | Terms `#operator`                           | Placeholders (section 1)                                                                                                                                                                          |
| D10 | Refund policy: keep the old "refund unused currency within 14 days" promise, or a waiver-based policy | Terms `#refunds`, Refunds `#unusedCurrency` | `NEXT_PUBLIC_REFUND_UNUSED_DAYS` (default 14, keeps the previously published promise; `0` hides the section). The Terms only summarise the statutory right and link to the Refund Policy.         |
| D11 | Governing law and disputes; arbitration or class-action waiver for US users                           | Terms `#law`                                | Law of Georgia plus the consumer's home-country mandatory law and courts. No arbitration clause.                                                                                                  |
| D12 | Dedicated domain mailboxes for legal, privacy, abuse                                                  | Terms `#operator`, `#contact`               | Support email for everything                                                                                                                                                                      |
| D2  | Paid-entry tournaments and prize types; whether ARC is ever paid out                                  | Terms `#tournaments`                        | Prizes are virtual items with no real-world value "unless the event rules clearly say otherwise". Paid events refunded if cancelled.                                                              |
| D4  | ARC token strategy (pay-in only vs promotion)                                                         | Terms `#crypto`                             | Pay-in only wording, risk warnings, "we do not offer ARC as an investment"                                                                                                                        |
| D13 | Subprocessor list, DPAs and transfer mechanisms (SCCs or EU-US DPF) per provider                      | Privacy `#recipients`, `#transfers`         | List re-verified against the code on 2026-12-27 ([SUBPROCESSORS.md](SUBPROCESSORS.md)); no agreement is signed by engineering. Owner confirms providers, signs DPAs and names the email provider. |
| D15 | Refund remedy for purchases paid with ARC: gem credit or manual return of ARC                         | Refunds `#crypto`                           | "At our choice, deliver the item or credit the equivalent value in gems; a manual return of ARC may be offered case by case". No outbound ARC transfer exists in the code.                        |
| D16 | Who issues refunds and within what time                                                               | Refunds `#howToRequest`                     | Refunds are manual (PayPal dashboard). The policy promises payment within 14 days of approval, which must be staffed.                                                                             |
| D17 | Consumer dispute resolution (ADR) participation                                                       | Legal Notice `#disputes`                    | "We are not currently taking part in dispute resolution proceedings before a consumer arbitration board."                                                                                         |
| D18 | Accessibility feedback reply time                                                                     | Accessibility `#feedback`                   | "We aim to reply within 5 business days."                                                                                                                                                         |
| -   | Support reply-time target on the contact page ("up to 2 business days")                               | Contact page                                | 2 business days. Change the i18n strings if you commit to something else.                                                                                                                         |

## 3. Terms of Service: sentences for lawyer review

Reference: `apps/web/src/shared/legal/docs/terms/en.ts`.

| Section id     | Sentence or topic                                                                                                                     | Why it needs review                                                                                                                                                                                                                        |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `agreement`    | "By creating an account, buying anything, or otherwise using ... you agree to these Terms."                                           | Browse-wrap acceptance is weak in some countries (e.g. US). Registration should use an explicit checkbox; the re-acceptance flow covers logged-in users.                                                                                   |
| `eligibility`  | Minimum age and "age of majority where you live if that is higher".                                                                   | Must match the age policy, store ratings, and local majority ages.                                                                                                                                                                         |
| `eligibility`  | Sanctions and country restrictions, use of IP address for them.                                                                       | Confirm the blocked jurisdiction list (D3) and the legal basis for geo-checks.                                                                                                                                                             |
| `userContent`  | The licence you give us (scope, survival for backups and already shared content).                                                     | Licence scope and duration; moral rights in civil-law countries.                                                                                                                                                                           |
| `moderation`   | "we will tell you what we did and why ... You can ask us to review the decision".                                                     | EU DSA Art. 17 (statement of reasons) and Art. 20 (internal complaint handling) may apply. Must match the moderation feature when it ships.                                                                                                |
| `virtualItems` | "a limited, personal, non-transferable licence ... You do not own them, and they are not money or property."                          | Enforceability of the "licence, not property" model varies; consumer authorities (e.g. EU CPC 2025 principles on in-game currencies) expect clear real-money price display.                                                                |
| `virtualItems` | "If we stop the Service, we will give reasonable notice and handle unused paid currency as required by law."                          | Decide whether to promise refunds on shutdown.                                                                                                                                                                                             |
| `virtualItems` | Removing currency or items for cheating, chargebacks, etc.                                                                            | Must be proportionate; check unfair-terms rules (EU Directive 93/13).                                                                                                                                                                      |
| `purchases`    | "Where the law requires it, the price includes taxes such as VAT."                                                                    | Depends on VAT/OSS registration or a Merchant of Record (D6).                                                                                                                                                                              |
| `purchases`    | Subscription auto-renewal, cancellation, and price change notice.                                                                     | US state auto-renewal laws, FTC rules, EU rules on price changes. Confirm a reminder email exists.                                                                                                                                         |
| `refunds`      | Statutory withdrawal right and the express-consent waiver wording.                                                                    | EU CRD Art. 16(m), UK CCRs reg. 37. The checkout checkbox and confirmation email (durable medium) are owned by the payments workstream and must match this text.                                                                           |
| `tournaments`  | Prize nature, "void where prohibited", disqualification, refunds of entry fees.                                                       | Paid entry plus prizes may be a prize competition, sweepstakes or gambling depending on the country (D1, D2). US sweepstakes law needs a free entry route.                                                                                 |
| `crypto`       | "We do not offer ARC as an investment", risk warnings, "usually not protected by deposit guarantee or investor compensation schemes". | MiCA marketing rules, UK FCA financial promotion rules, US securities law. Whether the platform is the issuer or promoter of ARC changes the analysis (D4). Previous Terms called ARC "not a security"; that legal conclusion was removed. |
| `crypto`       | "we may block them where the law requires".                                                                                           | Confirm the crypto jurisdiction list (D3), including RU and BY (EU Reg. 833/2014 Art. 5b).                                                                                                                                                 |
| `taxes`        | Shortened tax section.                                                                                                                | The previous text said "we may be required to provide tax reports or withhold taxes". Removed as unverified; confirm.                                                                                                                      |
| `termination`  | Suspension grounds, notice, refund of unused paid currency if closed "without a good reason".                                         | Unfair-terms and DSA Art. 23 review.                                                                                                                                                                                                       |
| `termination`  | Survival list (sections 12, 17, 18, 19).                                                                                              | Confirm which clauses survive.                                                                                                                                                                                                             |
| `disclaimers`  | "as is" and "as available".                                                                                                           | Limited effect against consumers in the EU and UK.                                                                                                                                                                                         |
| `liability`    | Cap at "the amount you paid us in the 12 months before the claim", exclusions.                                                        | Caps against consumers are often unenforceable; US state law differences.                                                                                                                                                                  |
| `law`          | Law of Georgia plus home-country mandatory law and courts.                                                                            | Rome I Art. 6 and Brussels I bis Art. 18 for EU consumers. Decide on arbitration for US users (D11).                                                                                                                                       |
| `changes`      | Advance notice and re-acceptance at next sign-in; "If you do not accept, you can stop using the Service".                             | Unilateral change clauses must be fair; decide on the notice period (e.g. 30 days).                                                                                                                                                        |
| `general`      | Language precedence: "the version in your language applies to you where the law requires; otherwise the English version applies".     | Some countries require the local language version to prevail for consumers.                                                                                                                                                                |

## 3b. Refund and Withdrawal Policy: sentences for lawyer review

Reference: `apps/web/src/shared/legal/docs/refunds/en.ts`. Checkout wording is
shared with the payments workstream (`docs/legal/payments-compliance.md`).

| Section id       | Sentence or topic                                                                                                                                                                            | Why it needs review                                                                                                                                                                                             |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `withdrawal`     | Waiver wording "I want my purchase delivered immediately. I understand that I lose my right of withdrawal once delivery starts." and "Digital content is only sold with immediate delivery". | CRD Art. 16(m) and UK CCRs reg. 37 need express request, acknowledgement and a confirmation on a durable medium. Selling only with immediate delivery is a business choice; check it is allowed in each market. |
| `withdrawal`     | Sponsorships: 14-day cancellation refunded minus days passed.                                                                                                                                | Sponsorships are described as donations without digital content; check whether they are a "service" for withdrawal purposes.                                                                                    |
| `howToWithdraw`  | Model withdrawal text.                                                                                                                                                                       | Must match Annex I(B) CRD model form.                                                                                                                                                                           |
| `unusedCurrency` | Voluntary refund of unused currency within N days.                                                                                                                                           | Voluntary promise; keep consistent with "all purchases final" wording elsewhere.                                                                                                                                |
| `faulty`         | Redeliver, fix, or full refund.                                                                                                                                                              | Digital Content Directive 2019/770 remedies (repair, price reduction, termination).                                                                                                                             |
| `otherCases`     | Refusal for used items or suspected abuse.                                                                                                                                                   | Unfair-terms review.                                                                                                                                                                                            |
| `crypto`         | ARC payments final; gem credit or manual ARC return.                                                                                                                                         | Whether a gem credit is an adequate remedy for a consumer who paid in crypto.                                                                                                                                   |
| `appStores`      | Store refunds handled by Apple and Google.                                                                                                                                                   | Accurate only if IAP is used; native builds currently sell nothing.                                                                                                                                             |
| `howToRequest`   | 14 days after approval; chargebacks may lead to removal of items.                                                                                                                            | CRD Art. 13 counts 14 days from the withdrawal notice, not from approval.                                                                                                                                       |

## 3d. Privacy Policy: sentences for lawyer review

Reference: `apps/web/src/shared/legal/docs/privacy/en.ts`. Section 8 (cookies)
and the cookie policy belong to the consent workstream.

| Section id      | Sentence or topic                                                                                | Why it needs review                                                                                                                                                                                                                                                                                                                                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `controller`    | Controller identity, DPO, EU/UK representatives (placeholders).                                  | GDPR Art. 13(1)(a)-(b), Art. 27 representative duty for a non-EU controller targeting EU/UK users.                                                                                                                                                                                                                                                                                                                                    |
| `dataWeCollect` | Inventory of data categories.                                                                    | Built from the code (auth, chat, payments, Solana, geo-IP, push, Sentry, analytics, support). Keep in sync with the App Store and Play data forms.                                                                                                                                                                                                                                                                                    |
| `purposes`      | Purpose to legal-basis mapping.                                                                  | Confirm each basis, especially legitimate interests for anti-cheat, geo checks and moderation, and whether a DPIA is needed.                                                                                                                                                                                                                                                                                                          |
| `recipients`    | Named providers and roles.                                                                       | Re-verified 2026-12-27 against package.json and env usage: full table in [SUBPROCESSORS.md](SUBPROCESSORS.md). Added MongoDB Atlas and Cloudflare; Sentry is not active yet. Still to decide: name the email provider, which of Plausible or PostHog is live, whether the domain is proxied by Cloudflare, and sign DPAs (D13). Discord receives support messages; ip-api.com receives IP addresses over plain HTTP from the backend. |
| `transfers`     | SCCs or EU-US DPF.                                                                               | Confirm the mechanism per provider and keep transfer impact assessments.                                                                                                                                                                                                                                                                                                                                                              |
| `retention`     | Criteria-based periods.                                                                          | Concrete periods are an owner decision (D7) owned by the data-rights workstream; replace criteria with numbers once set.                                                                                                                                                                                                                                                                                                              |
| `rights`        | One-month reply, identity checks, complaint authority.                                           | Name the lead authority (`NEXT_PUBLIC_SUPERVISORY_AUTHORITY`).                                                                                                                                                                                                                                                                                                                                                                        |
| `children`      | Minimum age from the age policy.                                                                 | Align with COPPA / GDPR-K / UK AADC depending on the age decision (D8).                                                                                                                                                                                                                                                                                                                                                               |
| `security`      | Breach notification promise.                                                                     | Needs an internal 72-hour breach runbook (GDPR Art. 33-34).                                                                                                                                                                                                                                                                                                                                                                           |
| `automated`     | No significant automated decisions without human review.                                         | Confirm for anti-cheat bans and geo-blocking.                                                                                                                                                                                                                                                                                                                                                                                         |
| `california`    | Notice at collection, "no sale or sharing", GPC honoured, sensitive data not used for inference. | CCPA/CPRA thresholds may not apply; if they do, a "Your Privacy Choices" footer link and request verification process are needed. The choices control writes `sale_sharing = false` to the consent store.                                                                                                                                                                                                                             |
| `brazil`        | LGPD bases and Art. 18 rights, encarregado.                                                      | LGPD requires naming the encarregado (DPO placeholder).                                                                                                                                                                                                                                                                                                                                                                               |
| `otherRegions`  | Summary for other countries.                                                                     | Russia (152-FZ data localisation) and Belarus have specific requirements; the app is localised for both, so confirm whether those users are served.                                                                                                                                                                                                                                                                                   |

## 3c. Legal Notice and Accessibility Statement: review points

| Document / section          | Topic                                                             | Why it needs review                                                                                                                                        |
| --------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Legal Notice `operator`     | All company facts are placeholders until set.                     | German DDG §5 and Austrian ECG require them to be complete and reachable in two clicks (footer link in a follow-up PR).                                    |
| Legal Notice `disputes`     | ADR statement.                                                    | Germany VSBG §36 requires a statement on willingness to take part. The EU ODR platform closed in July 2025, so it is not linked.                           |
| Legal Notice `content`      | Liability for own content and links.                              | Typical German imprint wording, limited effect.                                                                                                            |
| Accessibility `status`      | "Partially conformant with WCAG 2.1 AA".                          | Based on automated axe checks and limited manual testing; no formal audit was done. Micro-enterprises may be exempt from EAA service obligations; confirm. |
| Accessibility `features`    | Claims about keyboard use, reduced motion and colour-blind modes. | Verified only partly by engineers. Keep the list accurate as features change.                                                                              |
| Accessibility `enforcement` | National authority.                                               | Name the competent authority once the target markets are known.                                                                                            |

## 4. How versioning works

- `apps/web/src/shared/legal/documents.ts` holds `version` and `updated` for each
  document.
- Change `updated` for editorial fixes. Change `version` (and `updated`) only for
  material changes. A new Terms `version` makes signed-in users accept the new
  Terms on their next visit (re-acceptance flow, separate PR).
- Acceptance is stored per user in the `terms_acceptances` collection
  (backend `legal` module): version, time, and source (`signup` or `prompt`).
  Signed-in users who have not accepted the current `version` see a prompt
  with links to the Terms and Privacy Policy, a required checkbox, and the
  option to sign out. If the check fails, the prompt is not shown (fail open).
- Review point: whether existing users may keep using the service without
  accepting (today they can only sign out from the prompt; guests are not
  prompted), and whether the record needs the IP address or the text shown.

## 5. Open-source licences, footer and legal hub

- `/licenses` lists every production dependency of the web app (name,
  version, licence, homepage). `apps/web/scripts/generate-third-party-licenses.mjs`
  regenerates the list on every build (`prebuild`) from
  `pnpm licenses list --prod` and writes the full licence texts to
  `/third-party-notices.txt`. A unit test fails if a strong-copyleft (GPL or
  AGPL) package appears in the web inventory.
- Not covered yet (owner or engineering follow-up):
  - the mobile apps need their own notices screen (store builds bundle
    different packages);
  - the Stockfish engine (GPL-3.0) runs on the backend only; if it is ever
    shipped to browsers or apps, GPL obligations apply;
  - `@img/sharp-libvips` (LGPL-3.0) is a build/server-side image library, not
    shipped to browsers; confirm with a lawyer;
  - the licence of the music file `apps/web/public/music/clockwork-horizon.mp3`
    and of fonts and other media assets is not recorded in the inventory.
- The footer "Legal" column links to every legal document, the `/legal` hub
  lists each document with its version and last-updated date. Links to the
  DSA contact and illegal-content report pages are added when those pages
  ship.
