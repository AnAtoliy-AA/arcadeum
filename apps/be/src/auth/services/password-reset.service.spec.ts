import { Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { PasswordResetService } from './password-reset.service';

const sha256 = (value: string) =>
  crypto.createHash('sha256').update(value).digest('hex');

describe('PasswordResetService.consumeReset', () => {
  const userId = new Types.ObjectId();
  const token = 'plain-reset-token';

  function build(
    claimed: { _id?: Types.ObjectId; userId: Types.ObjectId } | null,
    opts: { userUpdateError?: Error; releaseError?: Error } = {},
  ) {
    const calls: string[] = [];
    const findOneAndUpdate = jest.fn(() => ({
      exec: () => {
        calls.push('claim');
        return Promise.resolve(claimed);
      },
    }));
    const updateOne = jest.fn(() => ({
      exec: () => {
        calls.push('updatePassword');
        return opts.userUpdateError
          ? Promise.reject(opts.userUpdateError)
          : Promise.resolve({ modifiedCount: 1 });
      },
    }));
    // Releasing a claimed reset token goes through tokenModel.updateOne.
    const releaseToken = jest.fn(() => ({
      exec: () => {
        calls.push('releaseToken');
        return opts.releaseError
          ? Promise.reject(opts.releaseError)
          : Promise.resolve({ modifiedCount: 1 });
      },
    }));
    const onPasswordChanged = jest.fn(() => {
      calls.push('endSessions');
      return Promise.resolve();
    });
    const service = new PasswordResetService(
      { updateOne } as never,
      { findOneAndUpdate, updateOne: releaseToken } as never,
      {} as never,
      { get: jest.fn() } as never,
      { onPasswordChanged } as never,
    );
    return {
      service,
      findOneAndUpdate,
      updateOne,
      releaseToken,
      onPasswordChanged,
      calls,
    };
  }

  it('claims the token atomically, using only a live and unused token', async () => {
    const { service, findOneAndUpdate } = build({ userId });

    await service.consumeReset(token, 'new-password-123');

    expect(findOneAndUpdate).toHaveBeenCalledTimes(1);
    const calls = findOneAndUpdate.mock.calls as unknown as Array<
      [
        { tokenHash: string; consumedAt: null; expiresAt: { $gt: Date } },
        { $set: { consumedAt: Date } },
      ]
    >;
    const [filter, update] = calls[0];
    expect(filter.tokenHash).toBe(sha256(token));
    expect(filter.consumedAt).toBeNull();
    expect(filter.expiresAt.$gt).toBeInstanceOf(Date);
    expect(update.$set.consumedAt).toBeInstanceOf(Date);
  });

  it('stores a hash of the new password, never the password itself', async () => {
    const { service, updateOne } = build({ userId });

    const result = await service.consumeReset(token, 'new-password-123');

    expect(result).toEqual({ ok: true });
    const calls = updateOne.mock.calls as unknown as Array<
      [{ _id: Types.ObjectId }, { $set: { passwordHash: string } }]
    >;
    const [filter, update] = calls[0];
    expect(filter._id).toEqual(userId);
    expect(update.$set.passwordHash).not.toBe('new-password-123');
    await expect(
      bcrypt.compare('new-password-123', update.$set.passwordHash),
    ).resolves.toBe(true);
  });

  it('signs the user out everywhere, and only after the password changed', async () => {
    const { service, onPasswordChanged, calls } = build({ userId });

    await service.consumeReset(token, 'new-password-123');

    expect(onPasswordChanged).toHaveBeenCalledWith(String(userId));
    expect(calls).toEqual(['claim', 'updatePassword', 'endSessions']);
  });

  it.each([['unknown, expired or already used', null]])(
    'does nothing for a %s token',
    async (_label, claimed) => {
      const { service, updateOne, onPasswordChanged } = build(claimed);

      const result = await service.consumeReset(token, 'new-password-123');

      expect(result).toEqual({ ok: false });
      expect(updateOne).not.toHaveBeenCalled();
      expect(onPasswordChanged).not.toHaveBeenCalled();
    },
  );

  it('lets only one of two parallel uses of the same link succeed', async () => {
    const { service, findOneAndUpdate, updateOne, onPasswordChanged } =
      build(null);
    // The first request wins the claim, the second finds nothing left to claim.
    findOneAndUpdate
      .mockReturnValueOnce({ exec: () => Promise.resolve({ userId }) })
      .mockReturnValueOnce({ exec: () => Promise.resolve(null) });

    const [first, second] = await Promise.all([
      service.consumeReset(token, 'first-password-1'),
      service.consumeReset(token, 'second-password-2'),
    ]);

    expect([first.ok, second.ok].sort()).toEqual([false, true]);
    expect(updateOne).toHaveBeenCalledTimes(1);
    expect(onPasswordChanged).toHaveBeenCalledTimes(1);
  });

  describe('when the password cannot be saved', () => {
    const tokenId = new Types.ObjectId();

    it('gives the reset link back so the user can try again', async () => {
      const failure = new Error('mongo down');
      const { service, releaseToken, onPasswordChanged, calls } = build(
        { _id: tokenId, userId },
        { userUpdateError: failure },
      );

      await expect(
        service.consumeReset(token, 'new-password-123'),
      ).rejects.toBe(failure);

      expect(releaseToken).toHaveBeenCalledWith(
        { _id: tokenId },
        { $set: { consumedAt: null } },
      );
      expect(calls).toEqual(['claim', 'updatePassword', 'releaseToken']);
      // The password did not change, so nobody is signed out.
      expect(onPasswordChanged).not.toHaveBeenCalled();
    });

    it('still reports the original error if releasing the link also fails', async () => {
      const failure = new Error('mongo down');
      const { service, onPasswordChanged } = build(
        { _id: tokenId, userId },
        { userUpdateError: failure, releaseError: new Error('release failed') },
      );

      await expect(
        service.consumeReset(token, 'new-password-123'),
      ).rejects.toBe(failure);
      expect(onPasswordChanged).not.toHaveBeenCalled();
    });
  });
});
