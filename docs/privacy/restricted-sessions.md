# Restricted sessions (banned accounts can appeal)

A banned account used to be refused at sign-in, so the person could not read the
statement of reasons or appeal (DSA Art. 17 and 20). Now they can sign in, but
only into a **restricted session**.

## Behaviour

- Password, magic link and OAuth sign-in prove who the person is first (a wrong
  password still answers "Invalid credentials", so a ban is never revealed to
  someone without the password).
- A banned account then gets a short-lived access token and **no refresh token**
  (`restricted: true` in the response). The refresh cookie is cleared, so the
  session cannot be renewed.
- Every route guarded by `JwtAuthGuard` that is not marked `@AllowBlocked()`
  answers **403** with `{ code: 'ACCOUNT_RESTRICTED', message }`.
- `@AllowBlocked()` routes: decisions list, appeal, age status, data export,
  account deletion. Logout is public.
- Accounts locked for being under the minimum age (`age_under_minimum`) are
  still refused: they have no decision to appeal.
- Web: after sign-in the app opens `/moderation?restricted=1`: a red "Your
  account is restricted" notice, the decisions with their statement of reasons,
  the appeal form, links to the DSA page and the terms, and a sign out button.
  The age prompt is not shown on that page.

## Code

- `apps/be/src/auth/lib/restricted-session.ts`
- `apps/be/src/auth/jwt/jwt.guard.ts` (403 for blocked accounts)
- `apps/web/src/features/moderation/ui/RestrictedBanner.tsx`

Mobile does not show the restricted page yet; a banned person who signs in on the
app gets 403 on API calls.
