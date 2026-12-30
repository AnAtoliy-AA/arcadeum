import { writeFileSync } from 'fs';
import {
  MONGO_URI_FILE_ENV,
  sharedMongoUriFile,
  startSharedMongo,
} from './integration-helpers';

/**
 * Jest globalSetup: starts ONE mongod shared by all integration specs.
 * The URI is persisted to a per-run temp file because jest workers are
 * separate processes; its path is exported through an env var that the
 * workers inherit.
 */
export default async function globalSetup(): Promise<void> {
  delete process.env[MONGO_URI_FILE_ENV];
  const file = sharedMongoUriFile();
  process.env[MONGO_URI_FILE_ENV] = file;
  writeFileSync(file, await startSharedMongo(), 'utf8');
}
