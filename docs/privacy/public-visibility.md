# Private players in public lists

Accounts the age policy keeps out of public view (minors in teen mode, and
accounts that have not declared an age while `AGE_UNDECLARED_POLICY` is
`restricted`) never appear with their real name, avatar, cosmetics or country on
public lists. They show as **"Private player"** (the same label as the activity
feed, key `home.activityFeed.hiddenPlayer`) with a neutral silhouette.

## Rule

- The check is `AgePolicyService.filterHidden(ids, capability)`: ids of **real
  accounts** that lack `public_activity` (lists, boards, rooms) or `public_profile`
  (search). Guests, bots and ids without an account are never hidden because they
  have no name to protect. `filterVisible` is the same classification, inverted.
- Servers send `isPrivate: true` plus the English fallback name
  (`PRIVATE_PLAYER_NAME`) and blank the cosmetics. Clients show their localized
  label and `PrivatePlayerAvatar`; private rows have no profile link.
- The viewer always sees themselves.

## Where it applies

| Surface                                               | Where                                                           | Notes                                                                                                                |
| ----------------------------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Activity feed, replays, public profile                | already covered (`activity-feed`, `replay`, `toPrivateProfile`) | unchanged                                                                                                            |
| Leaderboards (rows, podium, mythic, climbers, search) | `leaderboards.privacy.ts`                                       | Masked before search and paging, so a name search cannot unmask a row                                                |
| Solo score boards, ranking lists                      | `solo-scores.service.ts`, `ranking.service.ts`                  |                                                                                                                      |
| User search (`GET /auth/users/search`)                | `auth/lib/user-search.ts`                                       | Public fields only (id, username, display name); no e-mail match or output; private accounts cannot be found by name |
| Weekly cup roster (captains)                          | `weekly-cups.service.ts`                                        |                                                                                                                      |
| Public room list (`GET /games/rooms`)                 | `game-rooms.privacy.ts`                                         | Host, members, default room name ("<name>'s game #3") and chat names                                                 |

Admin pages that need e-mail use `GET /auth/users/admin-search` (role `admin`
only), which also matches on e-mail and returns e-mail and role.

| Spectator room page (`GET /games/rooms/:id`) | `game-rooms.service.ts` (`publicView`) | Players inside the room still see each other |
| Game history (list, detail, public result) | `game-history-builder.service.ts` | Co-players masked; the viewer always sees themselves; no e-mail |
| Friends list and friend requests | `friends.service.ts` | Row stays usable (invite, chat, remove) but has no profile link |
| Clan members and clan MVP list | `clans.service.ts`, `clan-leaderboards.service.ts` | |
| Season champions | `seasons.service.ts` | Masked at read time (stored names are never changed) |
| Weekly league standings | `weekly-league.service.ts`, `leagues.controller.ts` | |

All of these use `maskPrivateRows` / `toPrivateIdentity` from
`age-policy/lib/mask-private.ts`.

Rooms also never return **e-mail addresses** of anyone but the viewer any more
(the public room list used to include them).

## Still open

- Chat message bodies and system log lines in a game can still contain a name
  the author typed or the engine wrote at the time.
- In-game widgets show the server fallback "Private player" (English) for
  spectators, not the localized label.
- Public profile of a private account (`GET /auth/users/:id`) keeps username and
  display name (an id is needed to reach it, and rows no longer link to it).

## Owner note

With `AGE_UNDECLARED_POLICY=restricted` (default) every existing account that has not
answered the age prompt is hidden until it does, so boards fill with "Private player"
until people declare. Set `allow` to keep them visible meanwhile.

## E-mail and other private fields

Public payloads never carry e-mail, role flags beyond the cosmetic `role`, auth
provider ids, birth data, IPs, tokens or ban details. E-mail now only appears:

- for the owner (`/auth/me`, login responses);
- for admins (`GET /auth/users/admin-search`, admin user pages).

Search, room lists, chat participants, game history and game summaries return
`email: null` or omit the field. `common/testing/privacy-scan.ts` is a test
helper that walks a response and fails on e-mail shaped strings and private
keys; see `game-history-privacy.spec.ts` and `user-search.spec.ts`.
