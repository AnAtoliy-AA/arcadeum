import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Guards against GitHub Actions script injection (SEC review M7): untrusted
// event fields must reach shell scripts through env:, never inline.
const WORKFLOWS = join(process.cwd(), '../../.github/workflows');
const UNTRUSTED =
  /\$\{\{\s*(github\.event\.(pull_request\.(title|body|head\.ref|head\.label)|issue\.(title|body)|comment\.body|review\.body|head_commit\.(message|author\.(name|email)))|github\.head_ref|github\.event\.inputs\.[\w-]+|inputs\.(pr_title|target_branch|branch|tag|service))[^}]*\}\}/;

function runBlocks(text: string): string[] {
  const lines = text.split('\n');
  const blocks: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(\s*)(?:- )?run:\s*(.*)$/);
    if (!m) continue;
    const indent = m[1].length;
    const body = [m[2]];
    if (/^[|>]/.test(m[2])) {
      body.length = 0;
      for (let j = i + 1; j < lines.length; j++) {
        const l = lines[j];
        if (l.trim() && l.search(/\S/) <= indent) break;
        body.push(l);
      }
    }
    blocks.push(body.join('\n'));
  }
  return blocks;
}

describe('workflow script injection guard', () => {
  const files = readdirSync(WORKFLOWS).filter((f) => f.endsWith('.yml'));
  it('finds workflows', () => expect(files.length).toBeGreaterThan(5));

  it.each(files)('%s has no untrusted expression inside run:', (file) => {
    const text = readFileSync(join(WORKFLOWS, file), 'utf8');
    // Deploy workflows are workflow_dispatch/push only (write access needed);
    // their remote SSH scripts are tracked as a follow-up in the review.
    if (file.startsWith('deploy-oci')) return;
    for (const block of runBlocks(text)) {
      expect(block).not.toMatch(UNTRUSTED);
    }
    if (file === 'social-posts.yml') {
      expect(text).not.toMatch(/'\$\{\{ github\.event\.inputs\.tag \}\}'/);
    }
  });

  it('third-party actions are pinned to a commit SHA', () => {
    for (const file of files) {
      const text = readFileSync(join(WORKFLOWS, file), 'utf8');
      for (const m of text.matchAll(/uses:\s*([^\s@]+)@(\S+)/g)) {
        const [, action, ref] = m;
        if (/^(actions|github)\//.test(action) || action.startsWith('./'))
          continue;
        expect(ref, `${file}: ${action}`).toMatch(/^[0-9a-f]{40}$/);
      }
    }
  });
});
