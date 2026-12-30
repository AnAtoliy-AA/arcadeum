import { Logger } from '@nestjs/common';
import { Connection, ClientSession } from 'mongoose';

const logger = new Logger('TransactionUtil');

/**
 * True when the error only means "this server cannot run transactions", as on
 * a standalone MongoDB (local development, plain Docker). The wording depends
 * on the server and the driver: older combinations report the replica set
 * requirement, while driver 7 against a current server reports that retryable
 * writes are not supported, because transactions imply them.
 */
export function isTransactionUnsupportedError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  const codeName = (err as Record<string, unknown> | null)?.codeName;
  return (
    message.includes('replica set') ||
    message.includes('Transaction numbers') ||
    message.includes('does not support retryable writes') ||
    codeName === 'TransactionReceiverFailedToStart'
  );
}

export async function runInTransaction<T>(
  connection: Connection,
  fn: (session: ClientSession | undefined) => Promise<T>,
): Promise<T> {
  if (typeof connection?.startSession !== 'function') {
    return fn(undefined);
  }
  try {
    const session = await connection.startSession();
    try {
      let result!: T;
      await session.withTransaction(async () => {
        result = await fn(session);
      });
      return result;
    } finally {
      await session.endSession();
    }
  } catch (err) {
    if (isTransactionUnsupportedError(err)) {
      logger.warn(
        'MongoDB transactions not supported by the server, falling back to non-transactional execution',
      );
      return fn(undefined);
    }
    throw err;
  }
}
