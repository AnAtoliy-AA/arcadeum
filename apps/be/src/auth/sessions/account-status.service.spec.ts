import { Types } from 'mongoose';
import {
  ACCOUNT_STATUS_TTL_MS,
  AccountStatusService,
} from './account-status.service';

type Row = { isBlocked?: boolean; deletedAt?: Date | null } | null;

function build(row: Row | Error) {
  const exec = jest.fn(() =>
    row instanceof Error ? Promise.reject(row) : Promise.resolve(row),
  );
  const findById = jest.fn(() => ({
    select: () => ({ lean: () => ({ exec }) }),
  }));
  const service = new AccountStatusService({ findById } as never);
  return { service, findById, exec };
}

const id = () => new Types.ObjectId().toHexString();

describe('AccountStatusService', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('reports banned, deleted and healthy accounts', async () => {
    expect(await build({ isBlocked: true }).service.isBlocked(id())).toBe(true);
    expect(await build({ deletedAt: new Date() }).service.isBlocked(id())).toBe(
      true,
    );
    expect(await build({ isBlocked: false }).service.isBlocked(id())).toBe(
      false,
    );
    expect(await build(null).service.isBlocked(id())).toBe(false);
  });

  it('never queries for guest ids', async () => {
    const { service, findById } = build({ isBlocked: true });
    expect(await service.isBlocked('anon_1234')).toBe(false);
    expect(findById).not.toHaveBeenCalled();
  });

  it('caches for the TTL and then asks the database again', async () => {
    const { service, findById } = build({ isBlocked: false });
    const user = id();
    await service.isBlocked(user);
    await service.isBlocked(user);
    expect(findById).toHaveBeenCalledTimes(1);
    jest.advanceTimersByTime(ACCOUNT_STATUS_TTL_MS + 1);
    await service.isBlocked(user);
    expect(findById).toHaveBeenCalledTimes(2);
  });

  it('markBlocked takes effect at once without a lookup', async () => {
    const { service, findById } = build({ isBlocked: false });
    const user = id();
    await service.isBlocked(user);
    service.markBlocked(user);
    expect(await service.isBlocked(user)).toBe(true);
    expect(findById).toHaveBeenCalledTimes(1);
  });

  it('invalidate lets an unbanned user back in immediately', async () => {
    const { service } = build({ isBlocked: false });
    const user = id();
    service.markBlocked(user);
    service.invalidate(user);
    expect(await service.isBlocked(user)).toBe(false);
  });

  it('keeps the last answer when the database fails', async () => {
    const { service } = build(new Error('db down'));
    expect(await service.isBlocked(id())).toBe(false);
    const user = id();
    service.markBlocked(user);
    jest.advanceTimersByTime(ACCOUNT_STATUS_TTL_MS + 1);
    expect(await service.isBlocked(user)).toBe(true);
  });
});
