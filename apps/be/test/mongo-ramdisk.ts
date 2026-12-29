import { execFileSync } from 'child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';

/**
 * Local-only speed/robustness helper for the shared integration mongod.
 *
 * A replset mongod fsyncs its journal on every majority write. On a busy
 * macOS dev machine (several worktrees building and running hooks) those
 * fsyncs sit in uninterruptible disk wait for minutes, which showed up as
 * 60s beforeAll timeouts and 10 minute test stalls. Putting the throwaway
 * dbPath on a RAM disk removes the disk from the picture.
 *
 * Only active on macOS and never in CI. Opt out with ARCADEUM_MONGO_RAMDISK=0.
 * Any failure falls back to the default tmp dbPath (returns undefined).
 */
const RAMDISK_SECTORS = 2_097_152; // 1 GiB, RAM is only used as it is written
const RAMDISK_NAME = 'arcadeum-test-mongo';

export function ramdiskMountPoint(): string {
  return join(homedir(), '.cache', 'arcadeum-mongo-ramdisk');
}

function isMounted(mount: string): boolean {
  try {
    return execFileSync('mount', { encoding: 'utf8' }).includes(
      ` on ${mount} `,
    );
  } catch {
    return false;
  }
}

function mountRamdisk(mount: string): boolean {
  mkdirSync(mount, { recursive: true });
  if (isMounted(mount)) return true;
  const device = execFileSync(
    'hdiutil',
    ['attach', '-nomount', `ram://${RAMDISK_SECTORS}`],
    { encoding: 'utf8' },
  ).trim();
  execFileSync('newfs_hfs', ['-v', RAMDISK_NAME, device], { stdio: 'ignore' });
  execFileSync('mount', ['-t', 'hfs', '-o', 'nobrowse', device, mount], {
    stdio: 'ignore',
  });
  return isMounted(mount);
}

/** Returns a fresh empty dbPath on a RAM disk, or undefined to use tmp. */
export function createRamdiskDbPath(): string | undefined {
  if (
    process.platform !== 'darwin' ||
    process.env.CI ||
    process.env.ARCADEUM_MONGO_RAMDISK === '0'
  ) {
    return undefined;
  }
  try {
    const mount = ramdiskMountPoint();
    if (!existsSync(mount) || !isMounted(mount)) {
      if (!mountRamdisk(mount)) return undefined;
    }
    return mkdtempSync(join(mount, 'run-'));
  } catch {
    return undefined;
  }
}

/** Removes a dbPath created by createRamdiskDbPath. */
export function removeRamdiskDbPath(path: string | undefined): void {
  if (path) rmSync(path, { recursive: true, force: true });
}
