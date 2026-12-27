import type { Connection } from 'mongoose';
import {
  isTransactionUnsupportedError,
  runInTransaction,
} from './transaction.util';

/** A connection whose session runs the callback, or fails with `failure`. */
function connectionWith(failure?: Error) {
  const endSession = jest.fn().mockResolvedValue(undefined);
  const withTransaction = jest.fn(async (cb: () => Promise<void>) => {
    if (failure) throw failure;
    await cb();
  });
  const startSession = jest.fn().mockResolvedValue({
    withTransaction,
    endSession,
  });
  return {
    connection: { startSession } as unknown as Connection,
    withTransaction,
    endSession,
  };
}

describe('isTransactionUnsupportedError', () => {
  it.each([
    [
      'older standalone wording',
      'Transaction numbers are only allowed on a replica set member or mongos',
    ],
    ['replica set requirement', 'This operation requires a replica set'],
    [
      'driver 7 against a current standalone server',
      'This MongoDB deployment does not support retryable writes. Please add retryWrites=false to your connection string.',
    ],
  ])('recognizes the %s', (_label, message) => {
    expect(isTransactionUnsupportedError(new Error(message))).toBe(true);
  });

  it('recognizes the TransactionReceiverFailedToStart code name', () => {
    const err = Object.assign(new Error('x'), {
      codeName: 'TransactionReceiverFailedToStart',
    });
    expect(isTransactionUnsupportedError(err)).toBe(true);
  });

  it.each([
    ['a duplicate key error', 'E11000 duplicate key error collection: users'],
    ['a network error', 'connect ECONNREFUSED 127.0.0.1:27017'],
    ['a timeout', 'Server selection timed out after 10000 ms'],
  ])('does not treat %s as "transactions unsupported"', (_label, message) => {
    expect(isTransactionUnsupportedError(new Error(message))).toBe(false);
  });
});

describe('runInTransaction', () => {
  it('runs the function inside a transaction and returns its result', async () => {
    const { connection, withTransaction, endSession } = connectionWith();
    const fn = jest.fn().mockResolvedValue('done');

    await expect(runInTransaction(connection, fn)).resolves.toBe('done');

    expect(withTransaction).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledTimes(1);
    // A real session was passed in (anything but null or undefined).
    expect(fn).toHaveBeenCalledWith(expect.anything());
    expect(endSession).toHaveBeenCalledTimes(1);
  });

  it('runs without a session when the connection cannot start one', async () => {
    const fn = jest.fn().mockResolvedValue('plain');
    await expect(runInTransaction({} as Connection, fn)).resolves.toBe('plain');
    expect(fn).toHaveBeenCalledWith(undefined);
  });

  it.each([
    [
      'older wording',
      'Transaction numbers are only allowed on a replica set member or mongos',
    ],
    [
      'driver 7 wording on a standalone server',
      'This MongoDB deployment does not support retryable writes. Please add retryWrites=false to your connection string.',
    ],
  ])(
    'falls back to a non-transactional run on a standalone server (%s)',
    async (_label, message) => {
      const { connection, endSession } = connectionWith(new Error(message));
      const fn = jest.fn().mockResolvedValue('fallback');

      await expect(runInTransaction(connection, fn)).resolves.toBe('fallback');

      // The transaction never ran the callback, so the fallback runs it once,
      // without a session.
      expect(fn).toHaveBeenCalledTimes(1);
      expect(fn).toHaveBeenCalledWith(undefined);
      expect(endSession).toHaveBeenCalledTimes(1);
    },
  );

  it('rethrows an unrelated error instead of silently falling back', async () => {
    const failure = new Error('E11000 duplicate key error');
    const { connection } = connectionWith(failure);
    const fn = jest.fn();

    await expect(runInTransaction(connection, fn)).rejects.toBe(failure);
    expect(fn).not.toHaveBeenCalled();
  });
});
