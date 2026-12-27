import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule, getModelToken } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { Model, Types } from 'mongoose';
import {
  getSharedMongoUri,
  closeTestDatabase,
} from '../../test/integration-helpers';
import { User, UserDocument } from '../auth/schemas/user.schema';
import { AgePolicyModule } from './age-policy.module';
import { AgePolicyService, AGE_BLOCK_REASON } from './age-policy.service';
import { GuestAgeService } from './guest-age.service';
import { AgeRestrictedException } from './age-restricted.exception';

const NOW = new Date(Date.UTC(2026, 5, 15));

async function build(
  vars: Record<string, string>,
  dbName: string,
): Promise<TestingModule> {
  return Test.createTestingModule({
    imports: [
      MongooseModule.forRoot(getSharedMongoUri(), { dbName }),
      ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true }),
      AgePolicyModule,
    ],
  })
    .overrideProvider(ConfigService)
    .useValue({ get: (k: string) => vars[k] })
    .compile();
}

describe('AgePolicyService (integration)', () => {
  let moduleRef: TestingModule;
  let policy: AgePolicyService;
  let guests: GuestAgeService;
  let users: Model<UserDocument>;
  let n = 0;

  const makeUser = async (countryCode: string | null = 'us') => {
    n += 1;
    const doc = await users.create({
      email: `age${n}@test.local`,
      passwordHash: 'x',
      username: `age${n}`,
      usernameNormalized: `age${n}`,
      countryCode,
    });
    return String(doc._id);
  };

  beforeAll(async () => {
    moduleRef = await build({}, 'age-policy-integration');
    policy = moduleRef.get(AgePolicyService);
    guests = moduleRef.get(GuestAgeService);
    users = moduleRef.get(getModelToken(User.name));
    await users.deleteMany({});
    jest.spyOn(policy, 'now').mockReturnValue(NOW);
  });

  afterAll(async () => {
    await closeTestDatabase(moduleRef);
  });

  it('new accounts are undeclared and restricted', async () => {
    const id = await makeUser();
    const s = await policy.getStatus(id);
    expect(s).toMatchObject({
      mode: 'adults_only',
      declared: false,
      band: 'undeclared',
      minimumAge: 18,
    });
    expect(s.capabilities.purchases).toBe(false);
    await expect(policy.assertCan(id, 'crypto')).rejects.toBeInstanceOf(
      AgeRestrictedException,
    );
  });

  it('adult declaration unlocks everything and is once-only', async () => {
    const id = await makeUser();
    const s = await policy.declare(id, { birthYear: 1990, birthMonth: 3 });
    expect(s.band).toBe('adult');
    expect(s.chatScope).toBe('all');
    await expect(policy.can(id, 'purchases')).resolves.toBe(true);
    await expect(
      policy.declare(id, { birthYear: 2000, birthMonth: 1 }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('under-minimum declaration locks the account and keeps no birth date', async () => {
    const id = await makeUser();
    const s = await policy.declare(id, { birthYear: 2010, birthMonth: 1 });
    expect(s.band).toBe('under_minimum');
    expect(s.capabilities.account).toBe(false);
    const u = await users.findById(id).lean();
    expect(u?.isBlocked).toBe(true);
    expect(u?.blockedReason).toBe(AGE_BLOCK_REASON);
    const admin = await policy.getAdminStatus(id);
    expect(admin.birthYear).toBeNull();
    expect(admin.birthMonth).toBeNull();

    const reset = await policy.adminReset(id);
    expect(reset.band).toBe('undeclared');
    const after = await users.findById(id).lean();
    expect(after?.isBlocked).toBe(false);
  });

  describe('session revocation hooks', () => {
    let sessions: {
      onAccountBlocked: jest.Mock;
      onAccountUnblocked: jest.Mock;
    };
    beforeEach(() => {
      sessions = {
        onAccountBlocked: jest.fn().mockResolvedValue(undefined),
        onAccountUnblocked: jest.fn(),
      };
      (policy as unknown as { sessions: typeof sessions }).sessions = sessions;
    });
    afterEach(() => {
      (policy as unknown as { sessions?: unknown }).sessions = undefined;
    });

    it('ends the sessions of an under-minimum account, and only then', async () => {
      const adult = await makeUser();
      await policy.declare(adult, { birthYear: 1990, birthMonth: 1 });
      await policy.getStatus(adult);
      await policy.exportForUser(adult);
      expect(sessions.onAccountBlocked).not.toHaveBeenCalled();
      expect(sessions.onAccountUnblocked).not.toHaveBeenCalled();

      const child = await makeUser();
      await policy.declare(child, { birthYear: 2020, birthMonth: 1 });
      expect(sessions.onAccountBlocked).toHaveBeenCalledTimes(1);
      expect(sessions.onAccountBlocked).toHaveBeenCalledWith(child);
    });

    it('hides undeclared accounts on public lists until an adult declares', async () => {
      const id = await makeUser();
      expect((await policy.filterHidden([id])).has(id)).toBe(true);
      expect(
        (await policy.filterVisible([id], 'public_activity')).has(id),
      ).toBe(false);

      await policy.declare(id, { birthYear: 1990, birthMonth: 6 });

      expect((await policy.filterHidden([id])).has(id)).toBe(false);
      expect(
        (await policy.filterVisible([id], 'public_activity')).has(id),
      ).toBe(true);
    });

    it('lets an admin reset free the account immediately', async () => {
      const child = await makeUser();
      await policy.declare(child, { birthYear: 2020, birthMonth: 1 });
      await policy.adminReset(child);
      expect(sessions.onAccountUnblocked).toHaveBeenCalledWith(child);
    });
  });

  it('rejects implausible dates', async () => {
    const id = await makeUser();
    await expect(
      policy.declare(id, { birthYear: 2027, birthMonth: 1 }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('registration gate: required, plausible and above minimum', () => {
    expect(() => policy.assertRegistrationAllowed(undefined)).not.toThrow();
    expect(() =>
      policy.assertRegistrationAllowed({ birthYear: 2026, birthMonth: 12 }),
    ).toThrow(BadRequestException);
    expect(() =>
      policy.assertRegistrationAllowed({ birthYear: 2009, birthMonth: 1 }),
    ).toThrow(ForbiddenException);
    expect(() =>
      policy.assertRegistrationAllowed({ birthYear: 1999, birthMonth: 1 }),
    ).not.toThrow();
  });

  it('recordRegistration stores, exports and deletes the declaration', async () => {
    const id = await makeUser();
    await policy.recordRegistration(id, { birthYear: 1995, birthMonth: 8 });
    const admin = await policy.getAdminStatus(id);
    expect(admin).toMatchObject({
      declared: true,
      band: 'adult',
      birthYear: 1995,
      birthMonth: 8,
      age: 30,
      source: 'registration',
      countryCode: 'us',
    });
    await expect(policy.exportForUser(id)).resolves.toMatchObject({
      birthYear: 1995,
    });
    await policy.deleteForUser(id);
    await expect(policy.exportForUser(id)).resolves.toBeNull();
  });

  it('filterVisible returns only users allowed on public surfaces', async () => {
    const adult = await makeUser();
    const undeclared = await makeUser();
    await policy.declare(adult, { birthYear: 1980, birthMonth: 1 });
    const visible = await policy.filterVisible(
      [adult, undeclared, 'not-an-id'],
      'public_activity',
    );
    expect([...visible]).toEqual([adult]);
  });

  it('filterHidden returns real accounts the policy keeps private', async () => {
    const adult = await makeUser();
    const undeclared = await makeUser();
    await policy.declare(adult, { birthYear: 1980, birthMonth: 1 });
    const botLike = new Types.ObjectId().toHexString(); // no account at all
    const hidden = await policy.filterHidden([
      adult,
      undeclared,
      botLike,
      'anon_1234',
      'bot-1',
    ]);
    // Only the existing undeclared account: adults are public, ids without an
    // account (bots, guests, deleted rows) have no name to protect.
    expect([...hidden]).toEqual([undeclared]);
  });

  it('filterHidden and filterVisible never overlap', async () => {
    const a = await makeUser();
    const b = await makeUser();
    await policy.declare(a, { birthYear: 1985, birthMonth: 5 });
    const [hidden, visible] = await Promise.all([
      policy.filterHidden([a, b], 'public_profile'),
      policy.filterVisible([a, b], 'public_profile'),
    ]);
    expect([...visible]).toEqual([a]);
    expect([...hidden]).toEqual([b]);
  });

  it('guests: confirm once, under-minimum answer is sticky', async () => {
    const minor = 'anon_1111-aaaa';
    expect((await guests.getStatus(minor)).confirmed).toBe(false);
    await expect(guests.can(minor, 'chat_public')).resolves.toBe(false);
    const s = await guests.confirm(minor, { birthYear: 2012, birthMonth: 2 });
    expect(s.band).toBe('under_minimum');
    const retry = await guests.confirm(minor, {
      birthYear: 1990,
      birthMonth: 2,
    });
    expect(retry.band).toBe('under_minimum');

    const adult = 'anon_2222-bbbb';
    const ok = await guests.confirm(adult, { birthYear: 1990, birthMonth: 2 });
    expect(ok.capabilities.chat_public).toBe(true);
    expect(ok.capabilities.purchases).toBe(false);
    await expect(
      guests.confirm('not-a-guest', { birthYear: 1990, birthMonth: 2 }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});

describe('AgePolicyService teen mode (integration)', () => {
  let moduleRef: TestingModule;
  let policy: AgePolicyService;
  let users: Model<UserDocument>;

  beforeAll(async () => {
    moduleRef = await build(
      { AGE_POLICY_MODE: 'teen_mode', AGE_REQUIRE_AT_REGISTRATION: 'true' },
      'age-policy-teen-integration',
    );
    policy = moduleRef.get(AgePolicyService);
    users = moduleRef.get(getModelToken(User.name));
    await users.deleteMany({});
    jest.spyOn(policy, 'now').mockReturnValue(NOW);
  });

  afterAll(async () => {
    await closeTestDatabase(moduleRef);
  });

  it('applies the country consent age', async () => {
    const de = await users.create({
      email: 'teen-de@test.local',
      passwordHash: 'x',
      username: 'teende',
      usernameNormalized: 'teende',
      countryCode: 'de',
    });
    const s = await policy.declare(String(de._id), {
      birthYear: 2011,
      birthMonth: 1,
    });
    expect(s.band).toBe('minor_restricted');
    expect(s.chatScope).toBe('friends');
    expect(s.capabilities.public_profile).toBe(false);
    expect(policy.getMinimumAge()).toBe(13);
    expect(() => policy.assertRegistrationAllowed({})).toThrow(
      BadRequestException,
    );
    expect(() =>
      policy.assertRegistrationAllowed({ birthYear: 2012, birthMonth: 1 }),
    ).not.toThrow();
  });
});
