import { UnauthorizedException } from '@nestjs/common';
import { Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { RefreshTokenService } from './refresh-token.service';

const userId = new Types.ObjectId();

function build(stored: Record<string, unknown>) {
  const refreshModel = {
    findOne: jest.fn().mockResolvedValue(stored),
    create: jest.fn().mockResolvedValue({ id: 'new-id' }),
    updateOne: jest.fn().mockResolvedValue({}),
    updateMany: jest.fn().mockResolvedValue({}),
  };
  const userModel = {
    findById: jest.fn().mockResolvedValue({ _id: userId, email: 'a@b.c' }),
  };
  const jwt = {
    signAsync: jest.fn().mockResolvedValue('access'),
    decode: jest.fn().mockReturnValue({ exp: 9999999999 }),
  };
  const config = { get: jest.fn().mockReturnValue(undefined) };
  const service = new RefreshTokenService(
    config as never,
    refreshModel as never,
    userModel as never,
    jwt as never,
  );
  return { service, refreshModel };
}

const profile = () => ({}) as never;
const ensure = (u: never) =>
  Promise.resolve({ ...(u as object), username: 'u' }) as never;

describe('RefreshTokenService.refreshToken grace window', () => {
  const raw = 'abc.def';
  let hash: string;
  beforeAll(async () => {
    hash = await bcrypt.hash(raw, 4);
  });

  const doc = (over: Record<string, unknown>) => ({
    _id: 'doc1',
    id: 'doc1',
    userId,
    tokenHash: hash,
    expiresAt: new Date(Date.now() + 60_000),
    revoked: false,
    save: jest.fn(),
    ...over,
  });

  it('rotates a live token and stamps rotatedAt', async () => {
    const { service, refreshModel } = build(doc({}));
    const res = await service.refreshToken(raw, profile, ensure);
    expect(res.refreshToken).toBeTruthy();
    expect(refreshModel.updateOne).toHaveBeenCalledWith(
      { _id: 'doc1', revoked: false },
      { $set: { revoked: true, rotatedAt: expect.any(Date) as Date } },
    );
  });

  it('accepts a just-rotated token without revoking the family', async () => {
    const { service, refreshModel } = build(
      doc({ revoked: true, rotatedAt: new Date(Date.now() - 5_000) }),
    );
    const res = await service.refreshToken(raw, profile, ensure);
    expect(res.accessToken).toBe('access');
    expect(refreshModel.updateMany).not.toHaveBeenCalled();
  });

  it('revokes the family when a rotated token is replayed after the grace window', async () => {
    const { service, refreshModel } = build(
      doc({ revoked: true, rotatedAt: new Date(Date.now() - 120_000) }),
    );
    await expect(service.refreshToken(raw, profile, ensure)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(refreshModel.updateMany).toHaveBeenCalled();
  });

  it('does not grant grace to a revoked token with no rotatedAt', async () => {
    const { service, refreshModel } = build(doc({ revoked: true }));
    await expect(service.refreshToken(raw, profile, ensure)).rejects.toThrow(
      'Refresh token revoked',
    );
    expect(refreshModel.updateMany).toHaveBeenCalled();
  });

  it('requires a matching hash even inside the grace window', async () => {
    const { service, refreshModel } = build(
      doc({ revoked: true, rotatedAt: new Date() }),
    );
    await expect(
      service.refreshToken('abc.wrong', profile, ensure),
    ).rejects.toThrow(UnauthorizedException);
    expect(refreshModel.create).not.toHaveBeenCalled();
  });

  it('rejects a non-string token (cookie-parser j: object) with 401, not 500', async () => {
    const { service } = build(doc({}));
    await expect(
      service.refreshToken({ a: 1 } as unknown as string, profile, ensure),
    ).rejects.toThrow(UnauthorizedException);
  });
});

describe('RefreshTokenService.revokeByRawToken (logout)', () => {
  const raw = 'tok-id.secret';
  let hash: string;
  beforeAll(async () => {
    hash = await bcrypt.hash(raw, 4);
  });
  const doc = (over: Record<string, unknown> = {}) => ({
    _id: 'doc1',
    tokenHash: hash,
    revoked: false,
    ...over,
  });

  it('revokes a live token that matches', async () => {
    const { service, refreshModel } = build(doc());
    await service.revokeByRawToken(raw);
    expect(refreshModel.findOne).toHaveBeenCalledWith({
      tokenId: { $eq: 'tok-id' },
    });
    expect(refreshModel.updateOne).toHaveBeenCalledWith(
      { _id: 'doc1', revoked: false },
      { $set: { revoked: true } },
    );
  });

  it('does nothing for an empty or legacy (dotless) token and never scans', async () => {
    const { service, refreshModel } = build(doc());
    await service.revokeByRawToken('');
    await service.revokeByRawToken('legacytoken');
    expect(refreshModel.findOne).not.toHaveBeenCalled();
    expect(refreshModel.updateOne).not.toHaveBeenCalled();
  });

  it('does not revoke when the secret half does not match', async () => {
    const { service, refreshModel } = build(doc());
    await service.revokeByRawToken('tok-id.wrong');
    expect(refreshModel.updateOne).not.toHaveBeenCalled();
  });

  it('ignores unknown and already revoked tokens', async () => {
    const unknown = build(null as never);
    await unknown.service.revokeByRawToken(raw);
    expect(unknown.refreshModel.updateOne).not.toHaveBeenCalled();
    const revoked = build(doc({ revoked: true }));
    await revoked.service.revokeByRawToken(raw);
    expect(revoked.refreshModel.updateOne).not.toHaveBeenCalled();
  });

  it('never throws when the database fails', async () => {
    const { service, refreshModel } = build(doc());
    refreshModel.findOne.mockRejectedValue(new Error('db down'));
    await expect(service.revokeByRawToken(raw)).resolves.toBeUndefined();
  });
});

describe('RefreshTokenService legacy token scan limit', () => {
  function buildScan(limitEnv: string | undefined) {
    const exec = jest.fn().mockResolvedValue([]);
    const limit = jest.fn().mockReturnValue({ exec });
    const find = jest
      .fn()
      .mockReturnValue({ sort: jest.fn().mockReturnValue({ limit }) });
    const refreshModel = { findOne: jest.fn().mockResolvedValue(null), find };
    const config = {
      get: jest.fn((k: string) =>
        k === 'REFRESH_LEGACY_SCAN_LIMIT' ? limitEnv : undefined,
      ),
    };
    const service = new RefreshTokenService(
      config as never,
      refreshModel as never,
      {} as never,
      {} as never,
    );
    return { service, find, limit };
  }

  it('defaults to a small scan of 5 bcrypt compares', async () => {
    const { service, limit } = buildScan(undefined);
    await service.findRefreshTokenDocument('legacytoken');
    expect(limit).toHaveBeenCalledWith(5);
  });

  it('can be tuned, and 0 retires the legacy format without touching the database', async () => {
    const tuned = buildScan('12');
    await tuned.service.findRefreshTokenDocument('legacytoken');
    expect(tuned.limit).toHaveBeenCalledWith(12);
    const off = buildScan('0');
    await expect(
      off.service.findRefreshTokenDocument('legacytoken'),
    ).resolves.toBeNull();
    expect(off.find).not.toHaveBeenCalled();
  });

  it('a dotted token that is unknown never scans', async () => {
    const { service, find } = buildScan(undefined);
    await service.findRefreshTokenDocument('id.secret');
    expect(find).not.toHaveBeenCalled();
  });
});

describe('RefreshTokenService rejects operator-object tokens (NoSQL injection)', () => {
  const operatorPayloads: unknown[] = [
    { $ne: null },
    { $gt: '' },
    { tokenId: { $ne: null } },
    ['a.b'],
    42,
    null,
    undefined,
  ];

  it.each(operatorPayloads)(
    'findRefreshTokenDocument(%j) never reaches the database',
    async (payload) => {
      const { service, refreshModel } = build({ tokenId: 'x' });
      const find = jest.fn();
      Object.assign(refreshModel, { find });
      await expect(service.findRefreshTokenDocument(payload)).resolves.toBe(
        null,
      );
      expect(refreshModel.findOne).not.toHaveBeenCalled();
      expect(find).not.toHaveBeenCalled();
    },
  );

  it.each(operatorPayloads)(
    'revokeByRawToken(%j) is a no-op',
    async (payload) => {
      const { service, refreshModel } = build({ tokenId: 'x' });
      await service.revokeByRawToken(payload);
      expect(refreshModel.findOne).not.toHaveBeenCalled();
      expect(refreshModel.updateOne).not.toHaveBeenCalled();
    },
  );

  it.each(operatorPayloads)(
    'refreshToken(%j) answers 401 without a query',
    async (payload) => {
      const { service, refreshModel } = build({ tokenId: 'x' });
      await expect(
        service.refreshToken(payload as never, profile, ensure),
      ).rejects.toBeInstanceOf(UnauthorizedException);
      expect(refreshModel.findOne).not.toHaveBeenCalled();
    },
  );

  it('looks a real token up with an $eq filter, never a bare value', async () => {
    const { service, refreshModel } = build(null as never);
    await service.findRefreshTokenDocument('abc.def');
    expect(refreshModel.findOne).toHaveBeenCalledWith({
      tokenId: { $eq: 'abc' },
    });
  });
});
