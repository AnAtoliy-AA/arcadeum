# Analytics and funnel events

All client events go through `track()` in `apps/web/src/shared/lib/analytics.ts`
and reach Plausible or PostHog only when the visitor's consent allows it
(`features/consent/lib/analytics-gate.ts`). Declining analytics discards every
buffered event. Server side, the only first-party funnel data is the challenge
funnel (see below); no analytics event ever carries a name, email or user id.

## Funnel (visit to second-day return)

| Step                   | Event                                        | Fired when                                                         | Once per browser |
| ---------------------- | -------------------------------------------- | ------------------------------------------------------------------ | ---------------- |
| 1. Visit               | page view (provider default)                 | Any page load                                                      | no               |
| 2. First game started  | `funnel.first_game_started`                  | First solo start, quickplay, matchmaking match or accepted invite  | yes              |
| 3. First game finished | `funnel.first_game_finished`                 | First completed game (`statsStore.recordGameResult`)               | yes              |
| 4. Sign-up             | `funnel.signup_completed` (`method: email`)  | Successful email registration                                      | yes              |
| 5. Second day return   | `funnel.day2_return` (`daysSinceFirstVisit`) | First visit on a later calendar day than the first consented visit | yes              |

The "once" bookkeeping (`arcadeum_funnel_v1` in localStorage, see
`shared/analytics/milestones.ts`) is analytics storage: it is only read or
written after analytics consent, so a visitor who declines is never stored or
counted. Milestones carry attribution props (`attributionSource`, campaign) so
each step can be split by channel.

Known limits: OAuth sign-ups are not reported as `funnel.signup_completed` (the
callback cannot tell new from returning users); the day 2 check uses the
visitor's local calendar day; clearing browser storage restarts the funnel.

## Cohort events

| Event                                                                                                   | Meaning                                |
| ------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| `solo.game.started` / `solo.game.completed`                                                             | Solo (cold traffic) cohort             |
| `social.room.created`, `social.quickplay.started`, `social.matchmaking.joined/matched`                  | Social cohort entry points             |
| `social.invite.landed` / `social.invite.accepted`                                                       | Invite link opened / joined (K-factor) |
| `social.game.completed`                                                                                 | Finished multiplayer game              |
| `invite.shared`, `challenge.shared`, `post_game.challenge`, `post_game.share`, `post_game.play_another` | Post-game actions                      |
| `share.conversion.tracked`                                                                              | Sign-up through a referral code        |

Every cohort event carries `funnelPath` (`solo` or `social`) and the first and
last touch attribution (`utm_*`, `ref`). Challenge links use
`utm_source=challenge&utm_medium=invite&utm_campaign=post_game`.

## Challenge funnel (first party)

Admin > Statistics shows created, opened, friend finished and rewarded counts
for the last 30 days from `GET /challenges/admin/stats`. These counters hold no
personal data.
