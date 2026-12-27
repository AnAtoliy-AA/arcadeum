import { rmSync } from 'fs';
import { sharedMongoUriFile, stopSharedMongo } from './integration-helpers';

/** Jest globalTeardown: stops the shared mongod started in globalSetup. */
export default async function globalTeardown(): Promise<void> {
  await stopSharedMongo();
  rmSync(sharedMongoUriFile(), { force: true });
}
