import { Types } from 'mongoose';
import { socketRegistry } from '../../common/adapters/socket-registry';
import { SessionRevocationService } from './session-revocation.service';

describe('SessionRevocationService', () => {
  const userId = new Types.ObjectId().toHexString();

  function build(
    updateMany = jest.fn(() => ({ exec: () => Promise.resolve() })),
  ) {
    const status = { markBlocked: jest.fn(), invalidate: jest.fn() };
    const service = new SessionRevocationService(
      status as never,
      { updateMany } as never,
    );
    return { service, status, updateMany };
  }

  afterEach(() => {
    jest.restoreAllMocks();
    socketRegistry.clear();
  });

  it('flips the status cache, revokes refresh tokens and closes sockets', async () => {
    const sweep = jest
      .spyOn(socketRegistry, 'disconnectUser')
      .mockResolvedValue(2);
    const { service, status, updateMany } = build();

    await service.onAccountBlocked(userId);

    expect(status.markBlocked).toHaveBeenCalledWith(userId);
    expect(updateMany).toHaveBeenCalledWith(
      { userId: new Types.ObjectId(userId), revoked: false },
      { $set: { revoked: true } },
    );
    expect(sweep).toHaveBeenCalledWith(userId, expect.anything());
  });

  it('never throws, so a ban always succeeds', async () => {
    jest
      .spyOn(socketRegistry, 'disconnectUser')
      .mockRejectedValue(new Error('redis down'));
    const failing = jest.fn(() => ({
      exec: () => Promise.reject(new Error('mongo down')),
    }));
    const { service, status } = build(failing);

    await expect(service.onAccountBlocked(userId)).resolves.toBeUndefined();
    expect(status.markBlocked).toHaveBeenCalled();
  });

  describe('onPasswordChanged', () => {
    it('revokes refresh tokens and closes sockets without blocking the account', async () => {
      const sweep = jest
        .spyOn(socketRegistry, 'disconnectUser')
        .mockResolvedValue(1);
      const { service, status, updateMany } = build();

      await service.onPasswordChanged(userId);

      expect(updateMany).toHaveBeenCalledWith(
        { userId: new Types.ObjectId(userId), revoked: false },
        { $set: { revoked: true } },
      );
      expect(sweep).toHaveBeenCalledWith(userId, expect.anything());
      // The owner signs in again with the new password, so never block them.
      expect(status.markBlocked).not.toHaveBeenCalled();
    });

    it('never throws, so a reset is never undone by a revoke failure', async () => {
      jest
        .spyOn(socketRegistry, 'disconnectUser')
        .mockRejectedValue(new Error('redis down'));
      const failing = jest.fn(() => ({
        exec: () => Promise.reject(new Error('mongo down')),
      }));
      const { service } = build(failing);

      await expect(service.onPasswordChanged(userId)).resolves.toBeUndefined();
    });
  });

  it('unban drops the cached status', () => {
    const { service, status } = build();
    service.onAccountUnblocked(userId);
    expect(status.invalidate).toHaveBeenCalledWith(userId);
  });
});
