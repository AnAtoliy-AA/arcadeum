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

| Surface                                               | Where                                                           | Notes                                                                 |
| ----------------------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------- |
| Activity feed, replays, public profile                | already covered (`activity-feed`, `replay`, `toPrivateProfile`) | unchanged                                                             |
| Leaderboards (rows, podium, mythic, climbers, search) | `leaderboards.privacy.ts`                                       | Masked before search and paging, so a name search cannot unmask a row |
| Solo score boards, ranking lists                      | `solo-scores.service.ts`, `ranking.service.ts`                  |                                                                       |
| User search (`GET /auth/users/search`)                | `auth.service.ts`                                               | Private accounts cannot be found by name; the user finds themselves   |
| Weekly cup roster (captains)                          | `weekly-cups.service.ts`                                        |                                                                       |
| Public room list (`GET /games/rooms`)                 | `game-rooms.privacy.ts`                                         | Host, members, default room name ("<name>'s game #3") and chat names  |

Rooms also never return **e-mail addresses** of anyone but the viewer any more
(the public room list used to include them).

## Not covered yet

- A room's own page for spectators, game history and the friends list still show
  names (players inside a room see each other by design).
- Tournament brackets only carry ids; names come from the roster above.
- `GET /auth/users/search` still returns e-mail addresses of matched accounts to
  any signed-in user (it matches on e-mail too). That is a separate fix.
- Clan member lists, season champions and weekly leagues.

## Owner note

With `AGE_UNDECLARED_POLICY=restricted` (default) every existing account that has not
answered the age prompt is hidden until it does, so boards fill with "Private player"
until people declare. Set `allow` to keep them visible meanwhile.
