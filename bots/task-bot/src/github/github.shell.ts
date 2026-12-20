import { execFileSync, spawn } from 'child_process';

export function cleanWorkdir(cwd: string): void {
  try {
    execFileSync('git', ['checkout', '--', '.'], { encoding: 'utf-8', cwd });
    execFileSync('git', ['clean', '-fd'], { encoding: 'utf-8', cwd });
  } catch {
    // ignore — repo may be in a bad state
  }
}

export function extractRequirements(body: string): string[] {
  const reqSection = body.split('## Requirements')[1];
  if (!reqSection) return ['TBD'];
  return reqSection
    .split('\n')
    .filter((l) => l.startsWith('- [ ]'))
    .map((l) => l.replace(/^- \[ \]\s*/, ''));
}

export function spawnAsync(
  cmd: string,
  args: string[],
  opts: {
    cwd: string;
    timeout?: number;
    env?: Record<string, string>;
    onTimeoutApproaching?: () => Promise<'continue' | 'abort'>;
  },
): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      cwd: opts.cwd,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, ...opts.env },
    });
    let stdout = '';
    let stderr = '';
    let settled = false;
    let currentTimer: NodeJS.Timeout | undefined;
    let warningTimer: NodeJS.Timeout | undefined;
    child.stdout?.on('data', (d: Buffer) => (stdout += d.toString()));
    child.stderr?.on('data', (d: Buffer) => (stderr += d.toString()));

    const killChild = () => {
      try {
        process.kill(-child.pid!, 'SIGTERM');
      } catch {
        try {
          child.kill('SIGTERM');
        } catch {
          /* ignore */
        }
      }
    };

    const startTimer = (remainingMs: number) => {
      if (currentTimer) clearTimeout(currentTimer);
      if (warningTimer) clearTimeout(warningTimer);

      const warningMs = Math.max(0, remainingMs - 100_000);
      if (opts.onTimeoutApproaching && warningMs > 0) {
        warningTimer = setTimeout(() => {
          if (settled) return;
          opts.onTimeoutApproaching!().then((action) => {
            if (settled) return;
            if (action === 'abort') {
              settled = true;
              killChild();
              reject(new Error('Aborted by user'));
            } else {
              startTimer(900_000);
            }
          });
        }, warningMs);
      }

      currentTimer = setTimeout(() => {
        if (settled) return;
        settled = true;
        killChild();
        reject(new Error(`Timeout after ${Math.round(remainingMs / 1000)}s`));
      }, remainingMs);
    };

    if (opts.timeout) {
      startTimer(opts.timeout);
    }

    child.on('close', (code) => {
      if (settled) return;
      settled = true;
      if (currentTimer) clearTimeout(currentTimer);
      if (warningTimer) clearTimeout(warningTimer);
      if (code === 0) resolve(stdout.trim());
      else reject(new Error(stderr || `Exit code ${code}`));
    });
    child.on('error', (err) => {
      if (settled) return;
      settled = true;
      if (currentTimer) clearTimeout(currentTimer);
      if (warningTimer) clearTimeout(warningTimer);
      reject(err);
    });
  });
}
