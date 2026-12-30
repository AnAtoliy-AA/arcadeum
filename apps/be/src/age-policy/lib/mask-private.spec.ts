import type { AgePolicyService } from '../age-policy.service';
import { maskPrivateRows, toPrivateIdentity } from './mask-private';

const policy = (hidden: string[]) =>
  ({
    filterHidden: jest.fn().mockResolvedValue(new Set(hidden)),
  }) as unknown as AgePolicyService;

interface Row {
  userId: string;
  username: string;
  displayName: string | null;
  equippedAvatarId: string | null;
  wins: number;
}
const rows: Row[] = [
  {
    userId: 'a',
    username: 'alice',
    displayName: 'Alice',
    equippedAvatarId: 'x',
    wins: 3,
  },
  {
    userId: 'b',
    username: 'bob',
    displayName: 'Bob',
    equippedAvatarId: 'y',
    wins: 1,
  },
];

describe('maskPrivateRows', () => {
  it('masks hidden rows, keeps stats and the viewer own row', async () => {
    const out = await maskPrivateRows(
      rows,
      (r) => r.userId,
      policy(['a', 'b']),
      'b',
    );
    expect(out[0]).toMatchObject({
      userId: 'a',
      username: 'Private player',
      displayName: null,
      equippedAvatarId: null,
      isPrivate: true,
      wins: 3,
    });
    expect(out[1]).toEqual(rows[1]);
  });

  it('returns rows untouched when nobody is hidden or no policy is wired', async () => {
    expect(await maskPrivateRows(rows, (r) => r.userId, policy([]))).toBe(rows);
    expect(await maskPrivateRows(rows, (r) => r.userId, undefined)).toBe(rows);
  });

  it('does not add keys a row never had', () => {
    expect(toPrivateIdentity({ username: 'x' })).toEqual({
      username: 'Private player',
      isPrivate: true,
    });
  });
});
