import { randomBytes } from 'crypto';
import { readFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { HydratedDocument, Model, Types } from 'mongoose';
import type { Connection } from 'mongoose';
import { getConnectionToken } from '@nestjs/mongoose';
import type { TestingModule } from '@nestjs/testing';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import { createRamdiskDbPath, removeRamdiskDbPath } from './mongo-ramdisk';
import { User } from '../src/auth/schemas/user.schema';

/** Env var that carries the URI file path from globalSetup to test workers. */
export const MONGO_URI_FILE_ENV = 'ARCADEUM_INTEGRATION_MONGO_URI_FILE';

/**
 * File that carries the shared mongod URI from globalSetup to test workers.
 * The name is unique per jest run (pid + random) so concurrent runs from
 * different worktrees never read or delete each other's URI. globalSetup
 * publishes the path in `MONGO_URI_FILE_ENV`, which workers inherit.
 */
export function sharedMongoUriFile(): string {
  const fromEnv = process.env[MONGO_URI_FILE_ENV];
  if (fromEnv) return fromEnv;
  return join(
    tmpdir(),
    `arcadeum-integration-mongo-uri-${process.pid}-${randomBytes(4).toString('hex')}`,
  );
}

let sharedReplSet: MongoMemoryReplSet | undefined;
let sharedDbPath: string | undefined;

/**
 * Starts the single mongod shared by every integration spec.
 * Runs once in jest's globalSetup; `stopSharedMongo` (globalTeardown) ends it.
 */
export async function startSharedMongo(): Promise<string> {
  sharedDbPath = createRamdiskDbPath();
  sharedReplSet = await MongoMemoryReplSet.create({
    replSet: { count: 1 },
    instanceOpts: [
      {
        // Small cache: this mongod only holds throwaway test data.
        args: ['--wiredTigerCacheSizeGB', '0.25'],
        ...(sharedDbPath ? { dbPath: sharedDbPath } : {}),
      },
    ],
  });
  return sharedReplSet.getUri();
}

/** Stops the shared mongod. Safe to call when it was never started. */
export async function stopSharedMongo(): Promise<void> {
  await sharedReplSet?.stop();
  sharedReplSet = undefined;
  removeRamdiskDbPath(sharedDbPath);
  sharedDbPath = undefined;
}

/** URI of the shared mongod started by globalSetup. */
export function getSharedMongoUri(): string {
  return readFileSync(sharedMongoUriFile(), 'utf8').trim();
}

/**
 * Closes the mongoose connection opened by MongooseModule.forRoot.
 * Each integration spec calls this in afterAll so the shared mongod is not
 * kept alive by driver sockets/timers after the suite finishes.
 */
export async function closeTestDatabase(
  moduleRef: TestingModule,
): Promise<void> {
  const connection = moduleRef.get<Connection>(getConnectionToken());
  await connection.close();
}

/** Deterministic ObjectIds for integration tests — same IDs every run. */
export const TEST_IDS = {
  users: {
    alpha: new Types.ObjectId('665f1a000000000000000001'),
    beta: new Types.ObjectId('665f1a000000000000000002'),
    gamma: new Types.ObjectId('665f1a000000000000000003'),
    delta: new Types.ObjectId('665f1a000000000000000004'),
    epsilon: new Types.ObjectId('665f1a000000000000000005'),
  },
} as const;

const USER_SEEDS = [
  { id: TEST_IDS.users.alpha, name: 'alpha' },
  { id: TEST_IDS.users.beta, name: 'beta' },
  { id: TEST_IDS.users.gamma, name: 'gamma' },
  { id: TEST_IDS.users.delta, name: 'delta' },
  { id: TEST_IDS.users.epsilon, name: 'epsilon' },
];

let userIndex = 0;

/**
 * Creates a user with a deterministic ID and sequential username.
 * Pass `userModel` and optional overrides.
 */
export async function createTestUser(
  userModel: Model<User>,
  overrides: Partial<User> = {},
): Promise<{ id: string; doc: HydratedDocument<User> }> {
  const seed = USER_SEEDS[userIndex % USER_SEEDS.length];
  userIndex++;

  const doc = await userModel.create({
    _id: seed.id,
    email: `test-${seed.name}@test.com`,
    passwordHash: 'hash',
    username: `test_${seed.name}`,
    usernameNormalized: `test_${seed.name}`,
    coins: 0,
    gems: 0,
    blockedUsers: [],
    ...overrides,
  });

  return { id: doc._id.toHexString(), doc };
}

/** Reset the user counter between test suites if needed. */
export function resetTestUsers(): void {
  userIndex = 0;
}
