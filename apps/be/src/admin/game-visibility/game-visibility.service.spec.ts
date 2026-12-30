import type { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { GameVisibilityService } from './game-visibility.service';
import { GameVisibility } from './game-visibility.schema';

function makeModelMock(rows: Array<Record<string, unknown>>) {
  return {
    find: jest.fn().mockReturnValue({
      lean: jest.fn().mockResolvedValue(rows),
    }),
    findOneAndUpdate: jest.fn().mockReturnValue({
      lean: jest.fn().mockResolvedValue({}),
    }),
  };
}

describe('GameVisibilityService (read paths)', () => {
  it('returns all when no row exists', async () => {
    const model = makeModelMock([]);
    const moduleRef = await Test.createTestingModule({
      providers: [
        GameVisibilityService,
        { provide: getModelToken(GameVisibility.name), useValue: model },
      ],
    }).compile();
    const svc = moduleRef.get(GameVisibilityService);
    await expect(svc.getEffectiveTier('glimworm_v1')).resolves.toBe('all');
    await expect(
      svc.getEffectiveTier('glimworm_v1', 'time_attack'),
    ).resolves.toBe('all');
  });

  it('reads the game-level row when present', async () => {
    const model = makeModelMock([
      { gameId: 'glimworm_v1', variantId: null, tier: 'vip_plus' },
    ]);
    const moduleRef = await Test.createTestingModule({
      providers: [
        GameVisibilityService,
        { provide: getModelToken(GameVisibility.name), useValue: model },
      ],
    }).compile();
    const svc = moduleRef.get(GameVisibilityService);
    await expect(svc.getEffectiveTier('glimworm_v1')).resolves.toBe('vip_plus');
  });

  it('effective tier = max(game, variant)', async () => {
    const model = makeModelMock([
      { gameId: 'glimworm_v1', variantId: null, tier: 'all' },
      { gameId: 'glimworm_v1', variantId: 'time_attack', tier: 'vip_plus' },
    ]);
    const moduleRef = await Test.createTestingModule({
      providers: [
        GameVisibilityService,
        { provide: getModelToken(GameVisibility.name), useValue: model },
      ],
    }).compile();
    const svc = moduleRef.get(GameVisibilityService);
    await expect(
      svc.getEffectiveTier('glimworm_v1', 'time_attack'),
    ).resolves.toBe('vip_plus');
  });

  it('variant row without parent game row falls back to all for the game', async () => {
    const model = makeModelMock([
      { gameId: 'glimworm_v1', variantId: 'time_attack', tier: 'vip_plus' },
    ]);
    const moduleRef = await Test.createTestingModule({
      providers: [
        GameVisibilityService,
        { provide: getModelToken(GameVisibility.name), useValue: model },
      ],
    }).compile();
    const svc = moduleRef.get(GameVisibilityService);
    await expect(svc.getEffectiveTier('glimworm_v1')).resolves.toBe('all');
    await expect(
      svc.getEffectiveTier('glimworm_v1', 'time_attack'),
    ).resolves.toBe('vip_plus');
  });

  it('caches between reads within TTL', async () => {
    const model = makeModelMock([]);
    const moduleRef = await Test.createTestingModule({
      providers: [
        GameVisibilityService,
        { provide: getModelToken(GameVisibility.name), useValue: model },
      ],
    }).compile();
    const svc = moduleRef.get(GameVisibilityService);
    await svc.getEffectiveTier('glimworm_v1');
    await svc.getEffectiveTier('glimworm_v1');
    expect(model.find).toHaveBeenCalledTimes(1);
  });

  it('canSee respects effective tier and role', async () => {
    const model = makeModelMock([
      { gameId: 'glimworm_v1', variantId: 'time_attack', tier: 'vip_plus' },
    ]);
    const moduleRef = await Test.createTestingModule({
      providers: [
        GameVisibilityService,
        { provide: getModelToken(GameVisibility.name), useValue: model },
      ],
    }).compile();
    const svc = moduleRef.get(GameVisibilityService);
    await expect(
      svc.canSee('free', 'glimworm_v1', 'time_attack'),
    ).resolves.toBe(false);
    await expect(svc.canSee('vip', 'glimworm_v1', 'time_attack')).resolves.toBe(
      true,
    );
  });
});

describe('GameVisibilityService (new tier interactions)', () => {
  it('returns the stricter of game/variant when mixing new and old tiers (developers_plus < none)', async () => {
    const model = makeModelMock([
      { gameId: 'glimworm_v1', variantId: null, tier: 'developers_plus' },
      { gameId: 'glimworm_v1', variantId: 'time_attack', tier: 'none' },
    ]);
    const moduleRef = await Test.createTestingModule({
      providers: [
        GameVisibilityService,
        { provide: getModelToken(GameVisibility.name), useValue: model },
      ],
    }).compile();
    const svc = moduleRef.get(GameVisibilityService);
    await expect(
      svc.getEffectiveTier('glimworm_v1', 'time_attack'),
    ).resolves.toBe('none');
  });

  it('whole-game none beats any variant tier', async () => {
    const model = makeModelMock([
      { gameId: 'glimworm_v1', variantId: null, tier: 'none' },
      { gameId: 'glimworm_v1', variantId: 'time_attack', tier: 'all' },
    ]);
    const moduleRef = await Test.createTestingModule({
      providers: [
        GameVisibilityService,
        { provide: getModelToken(GameVisibility.name), useValue: model },
      ],
    }).compile();
    const svc = moduleRef.get(GameVisibilityService);
    await expect(
      svc.getEffectiveTier('glimworm_v1', 'time_attack'),
    ).resolves.toBe('none');
  });

  it('developers_plus on variant beats all on game', async () => {
    const model = makeModelMock([
      { gameId: 'glimworm_v1', variantId: null, tier: 'all' },
      {
        gameId: 'glimworm_v1',
        variantId: 'time_attack',
        tier: 'developers_plus',
      },
    ]);
    const moduleRef = await Test.createTestingModule({
      providers: [
        GameVisibilityService,
        { provide: getModelToken(GameVisibility.name), useValue: model },
      ],
    }).compile();
    const svc = moduleRef.get(GameVisibilityService);
    await expect(
      svc.getEffectiveTier('glimworm_v1', 'time_attack'),
    ).resolves.toBe('developers_plus');
  });
});

describe('GameVisibilityService (write paths)', () => {
  it('setGameTier upserts and invalidates cache', async () => {
    const upsertMock = jest.fn().mockReturnValue({
      lean: jest.fn().mockResolvedValue({}),
    });
    const model = {
      find: jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue([]),
      }),
      findOneAndUpdate: upsertMock,
    };
    const moduleRef = await Test.createTestingModule({
      providers: [
        GameVisibilityService,
        { provide: getModelToken(GameVisibility.name), useValue: model },
      ],
    }).compile();
    const svc = moduleRef.get(GameVisibilityService);
    await svc.setGameTier('glimworm_v1', 'vip_plus', 'admin-1');
    expect(upsertMock).toHaveBeenCalledWith(
      { gameId: 'glimworm_v1', variantId: null },
      { $set: { tier: 'vip_plus', updatedBy: 'admin-1' } },
      { upsert: true, returnDocument: 'after' },
    );
    // After write, next read forces re-query
    await svc.getEffectiveTier('glimworm_v1');
    expect(model.find).toHaveBeenCalledTimes(1); // map was reloaded
  });

  it('setVariantTier rejects unknown variant', async () => {
    const model = {
      find: jest
        .fn()
        .mockReturnValue({ lean: jest.fn().mockResolvedValue([]) }),
      findOneAndUpdate: jest.fn(),
    };
    const moduleRef = await Test.createTestingModule({
      providers: [
        GameVisibilityService,
        { provide: getModelToken(GameVisibility.name), useValue: model },
      ],
    }).compile();
    const svc = moduleRef.get(GameVisibilityService);
    await expect(
      svc.setVariantTier('glimworm_v1', 'bogus', 'vip_plus', 'admin-1'),
    ).rejects.toThrow(/unknown variant/i);
  });
});

it('listForAdmin returns the full catalog joined with tiers (defaults to all)', async () => {
  const model = {
    find: jest.fn().mockReturnValue({
      lean: jest.fn().mockResolvedValue([
        { gameId: 'glimworm_v1', variantId: null, tier: 'premium_plus' },
        { gameId: 'glimworm_v1', variantId: 'time_attack', tier: 'vip_plus' },
      ]),
    }),
    findOneAndUpdate: jest.fn(),
  };
  const moduleRef = await Test.createTestingModule({
    providers: [
      GameVisibilityService,
      { provide: getModelToken(GameVisibility.name), useValue: model },
    ],
  }).compile();
  const svc = moduleRef.get(GameVisibilityService);
  const rows = await svc.listForAdmin();
  const glim = rows.find((r) => r.gameId === 'glimworm_v1');
  expect(glim?.tier).toBe('premium_plus');
  expect(glim?.variants).toEqual(
    expect.arrayContaining([
      { variantId: 'battle_royale', tier: 'all' },
      { variantId: 'time_attack', tier: 'vip_plus' },
      { variantId: 'lives_heats', tier: 'all' },
    ]),
  );
  const texas = rows.find((r) => r.gameId === 'texas_holdem_v1');
  expect(texas?.tier).toBe('all');
  expect(texas?.variants).toEqual([{ variantId: 'standard', tier: 'all' }]);
});

describe('GameVisibilityService production defaults', () => {
  const build = (
    nodeEnv: string,
    rows: Array<Record<string, unknown>> = [],
    e2e?: string,
  ) =>
    new GameVisibilityService(
      makeModelMock(rows) as unknown as ConstructorParameters<
        typeof GameVisibilityService
      >[0],
      {
        get: (k: string) => (k === 'E2E' ? e2e : nodeEnv),
      } as unknown as ConfigService,
    );

  it('defaults ArcadePet off in production and on elsewhere', async () => {
    await expect(
      build('production').getEffectiveTier('arcade_pet_v1'),
    ).resolves.toBe('none');
    await expect(
      build('development').getEffectiveTier('arcade_pet_v1'),
    ).resolves.toBe('all');
  });

  it('keeps the flag on for e2e runs on a production build', async () => {
    await expect(
      build('production', [], 'true').getEffectiveTier('arcade_pet_v1'),
    ).resolves.toBe('all');
  });

  it('keeps other games on by default in production', async () => {
    await expect(
      build('production').getEffectiveTier('chess_v1'),
    ).resolves.toBe('all');
  });

  it('lets an admin override turn the default-off game on', async () => {
    const svc = build('production', [
      { gameId: 'arcade_pet_v1', variantId: null, tier: 'all' },
    ]);
    await expect(svc.getEffectiveTier('arcade_pet_v1')).resolves.toBe('all');
  });
});
