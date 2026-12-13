// Generates the third-party licence inventory for the web app at build time.
//
// Output:
//  - src/shared/legal/generated/third-party-licenses.json: name, version,
//    licence, and homepage of every production dependency (rendered by the
//    /licenses page). Checked in so tests and type-checks work; refreshed
//    on every build.
//  - public/third-party-notices.txt: the full licence and notice texts,
//    required for attribution by MIT, BSD, Apache-2.0 and similar licences.
//    Generated only (gitignored).
//
// Source: `pnpm licenses list --prod --json` for this workspace package.
// If pnpm is unavailable, the existing JSON is kept and the build continues.

import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const JSON_OUT = path.join(
  ROOT,
  'src/shared/legal/generated/third-party-licenses.json',
);
const TEXT_OUT = path.join(ROOT, 'public/third-party-notices.txt');
const LICENSE_FILE = /^(licen[cs]e|copying|notice)(\.(md|txt|markdown))?$/i;

/** @returns {Record<string, Array<{name:string, versions:string[], paths?:string[], license:string, homepage?:string, author?:string}>>} */
function readInventory() {
  const pkg = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const out = execFileSync(
    'pnpm',
    ['--filter', pkg.name, 'licenses', 'list', '--prod', '--json'],
    { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  );
  return JSON.parse(out);
}

function cleanUrl(value) {
  if (typeof value !== 'string') return undefined;
  const url = value.replace(/^git\+/, '').replace(/\.git$/, '');
  return /^https:\/\//.test(url) ? url : undefined;
}

function readLicenseTexts(dir) {
  if (!dir || !existsSync(dir)) return '';
  return readdirSync(dir)
    .filter((f) => LICENSE_FILE.test(f))
    .sort()
    .map((f) => readFileSync(path.join(dir, f), 'utf8').trim())
    .join('\n\n');
}

export function buildEntries(inventory) {
  const entries = [];
  for (const [license, pkgs] of Object.entries(inventory)) {
    for (const p of pkgs) {
      for (const [i, version] of p.versions.entries()) {
        entries.push({
          name: p.name,
          version,
          license,
          homepage: cleanUrl(p.homepage),
          dir: p.paths?.[i] ?? p.paths?.[0],
        });
      }
    }
  }
  entries.sort(
    (a, b) =>
      a.name.localeCompare(b.name) || a.version.localeCompare(b.version),
  );
  return entries;
}

async function main() {
  let inventory;
  try {
    inventory = readInventory();
  } catch (err) {
    if (existsSync(JSON_OUT)) {
      console.warn(
        `[licenses] could not read dependencies (${err.message}); keeping existing ${JSON_OUT}`,
      );
      return;
    }
    throw err;
  }

  const entries = buildEntries(inventory);
  const json = entries.map(({ name, version, license, homepage }) => ({
    name,
    version,
    license,
    ...(homepage ? { homepage } : {}),
  }));
  await mkdir(path.dirname(JSON_OUT), { recursive: true });
  await writeFile(JSON_OUT, JSON.stringify(json, null, 2) + '\n', 'utf8');

  const text = entries
    .map((e) => {
      const body = readLicenseTexts(e.dir) || `License: ${e.license}`;
      return `${e.name}@${e.version} (${e.license})\n${'-'.repeat(72)}\n${body}\n`;
    })
    .join('\n');
  await writeFile(
    TEXT_OUT,
    `Third-party software notices for the web app.\nGenerated at build time from production dependencies.\n\n${text}`,
    'utf8',
  );
  console.log(`[licenses] ${entries.length} packages written`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    console.error('[licenses] failed:', err);
    process.exit(1);
  });
}
