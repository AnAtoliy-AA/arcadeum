import type { Model } from 'mongoose';
import type { AgePolicyService } from '../../age-policy/age-policy.service';
import type { UserDocument } from '../schemas/user.schema';
import { searchUsers } from './user-search';

const rows = [
  {
    _id: '65a000000000000000000001',
    username: 'alice',
    usernameNormalized: 'alice',
    displayName: 'Alice',
    email: 'alice.secret@example.com',
    role: 'admin',
  },
];

function build() {
  const find = jest.fn().mockReturnValue({
    select: () => ({
      sort: () => ({
        limit: () => ({ lean: () => ({ exec: () => Promise.resolve(rows) }) }),
      }),
    }),
  });
  const model = { find } as unknown as Model<UserDocument>;
  const agePolicy = {
    filterHidden: jest.fn().mockResolvedValue(new Set<string>()),
  } as unknown as AgePolicyService;
  return { model, agePolicy, find };
}

describe('searchUsers privacy', () => {
  it('public search returns only public fields and never matches on e-mail', async () => {
    const { model, agePolicy, find } = build();
    const result = await searchUsers(model, agePolicy, {
      query: 'alice',
      requestingUserId: 'someone-else',
    });
    expect(result).toEqual([
      { id: rows[0]._id, username: 'alice', displayName: 'Alice' },
    ]);
    expect(JSON.stringify(result)).not.toMatch(/@|email|role/i);
    const filter = (
      find.mock.calls as [{ $or: Record<string, unknown>[] }][]
    )[0][0];
    expect(filter.$or.some((c) => 'email' in c)).toBe(false);
  });

  it('admin lookup matches on and returns e-mail and role', async () => {
    const { model, agePolicy, find } = build();
    const result = await searchUsers(model, agePolicy, {
      query: 'alice.secret',
      requestingUserId: 'admin-id',
      adminLookup: true,
    });
    expect(result[0]).toMatchObject({
      email: 'alice.secret@example.com',
      role: 'admin',
    });
    const filter = (
      find.mock.calls as [{ $or: Record<string, unknown>[] }][]
    )[0][0];
    expect(filter.$or.some((c) => 'email' in c)).toBe(true);
  });
});
