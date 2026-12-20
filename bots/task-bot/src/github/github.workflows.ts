import { Logger } from '@nestjs/common';

import { execFileSync } from 'child_process';

import { NotificationService } from '../notification/notification.service';

import { GitHubGitService } from './github.git.service';

import { cleanWorkdir, spawnAsync } from './github.shell';

/** The few GitHubService members the extracted workflows need. */
export interface GitHubWorkflowDeps {
  logger: Logger;
  git: GitHubGitService;
  notificationService: NotificationService;
  fetchErrorLogs: (
    failedChecks: Array<{ name: string; state: string; link: string }>,
  ) => string;
}

export async function runFixPR(
  deps: GitHubWorkflowDeps,
  prNumber: string,
  engine: string,
  cwd: string,
  data: {
    branchName: string;
    failedChecks?: Array<{ name: string; state: string; link: string }>;
    reviewComments?: string;
  },
): Promise<{ success: boolean; message: string; branchName?: string }> {
  try {
    const { branchName, failedChecks = [], reviewComments = '' } = data;

    const promptParts: string[] = [
      `Fix all issues on PR #${prNumber} (branch: ${branchName}).`,
      '',
    ];

    if (failedChecks.length > 0) {
      promptParts.push('## CI Failures');
      for (const f of failedChecks) {
        promptParts.push(`- ${f.name}`);
      }

      const errorOutput = deps.fetchErrorLogs(failedChecks);
      if (errorOutput) {
        promptParts.push(
          '',
          '## Actual Error Output',
          '```',
          errorOutput,
          '```',
        );
      }

      promptParts.push(
        '',
        'Fix the issues shown in the error output above.',
        '',
      );
    }

    if (reviewComments) {
      promptParts.push('## Review Comments');
      promptParts.push(reviewComments);
      promptParts.push(
        '',
        'Address all review feedback. Apply suggestions where provided.',
        '',
      );
    }

    if (failedChecks.length === 0 && !reviewComments) {
      promptParts.push('No CI failures or review comments found.');
    }

    promptParts.push(
      '## Verification',
      'After making changes, run ALL of these to verify:',
      '- `pnpm lint`',
      '- `pnpm --filter web type-check`',
      '- `pnpm --filter be build`',
      '- `pnpm --filter be test`',
      '',
      '## Rules',
      '- DO NOT load any skills or plugins.',
      '- DO NOT explore the codebase beyond what is needed to fix the error.',
      '- DO NOT run `gh issue list` or `gh issue view`.',
      '- DO NOT create tasks or use the task/actor tools.',
      '- DO NOT implement new features — only fix the specific error shown above.',
      '- Max 500 lines per file.',
      '- Do not add comments unless asked.',
      '- Do NOT run `git commit`, `git add`, or `git push` under ANY circumstances.',
      '- The processor handles all git operations after you finish.',
      '- Just make code changes and run the verification commands above.',
    );

    const prompt = promptParts.join('\n');
    const escapedPrompt = prompt
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"')
      .replace(/\n/g, '\\n');

    cleanWorkdir(cwd);
    execFileSync('git', ['fetch', 'origin'], { encoding: 'utf-8', cwd });
    execFileSync(
      'git',
      ['checkout', '-B', branchName, `origin/${branchName}`],
      { encoding: 'utf-8', cwd },
    );
    try {
      execFileSync('git', ['config', 'core.hooksPath', '/dev/null'], {
        encoding: 'utf-8',
        cwd,
      });
    } catch {
      // ignore
    }

    deps.git.installDeps(cwd);

    const cli = 'opencode';
    const runArgs = [
      'run',
      escapedPrompt,
      '-m',
      'opencode/mimo-v2.5-free',
      '--dangerously-skip-permissions',
    ];
    await spawnAsync(cli, runArgs, {
      cwd,
      timeout: 900_000,
      env: { HUSKY: '0' },
      onTimeoutApproaching: async () => {
        await deps.notificationService.publish({
          jobId: `timeout-fix-${prNumber}`,
          issueNum: prNumber,
          engine,
          success: true,
          message: `AI engine is taking longer than expected on PR #${prNumber}. Continue or abort?`,
          timestamp: Date.now(),
          type: 'timeout-prompt',
        });
        return deps.notificationService.waitForTimeoutResponse(
          `timeout-fix-${prNumber}`,
          3 * 60 * 1000,
        );
      },
    }).catch((err) => {
      deps.logger.warn(
        `AI engine finished with error: ${(err as Error).message} — checking for partial changes`,
      );
    });

    execFileSync('git', ['add', '-A'], { encoding: 'utf-8', cwd });

    let hasChanges = false;
    try {
      execFileSync('git', ['diff', '--cached', '--quiet'], {
        encoding: 'utf-8',
        cwd,
      });
    } catch {
      hasChanges = true;
    }

    if (!hasChanges) {
      return { success: true, message: 'No changes needed' };
    }

    execFileSync(
      'git',
      [
        'commit',
        '--no-verify',
        '-m',
        'fix: resolve CI failures and review feedback',
      ],
      { encoding: 'utf-8', cwd },
    );

    deps.logger.log(`Fixes committed on ${branchName} — processor will push`);

    return {
      success: true,
      message: `Fixes committed on ${branchName}`,
      branchName,
    };
  } catch (err) {
    return { success: false, message: `Fix failed: ${(err as Error).message}` };
  }
}

export async function runCheckAndFixCI(
  deps: GitHubWorkflowDeps,
  prNumber: string,
  engine: 'opencode',
  cwd: string,
  data: {
    branchName: string;
    failedChecks: Array<{ name: string; state: string; link: string }>;
  },
): Promise<{ success: boolean; message: string; branchName?: string }> {
  try {
    const { branchName, failedChecks } = data;

    const failedNames = failedChecks.map((c) => c.name).join(', ');
    const promptParts: string[] = [
      `Fix CI failures for PR #${prNumber}: ${failedNames}`,
      '',
      'CI failed checks:',
      ...failedChecks.map((c) => `- ${c.name}: ${c.link}`),
    ];

    const errorOutput = deps.fetchErrorLogs(failedChecks);
    if (errorOutput) {
      promptParts.push('', '## Actual Error Output', '```', errorOutput, '```');
    }

    promptParts.push(
      '',
      'Instructions:',
      '- Fix the issues shown in the error output above.',
      '- If no error output is available, run the failing commands locally to see errors.',
      '',
      '## Verification',
      'After making changes, run ALL of these to verify:',
      '- `pnpm lint`',
      '- `pnpm --filter web type-check`',
      '- `pnpm --filter be build`',
      '- `pnpm --filter be test`',
      '',
      '## Rules',
      '- DO NOT load any skills or plugins.',
      '- DO NOT explore the codebase beyond what is needed to fix the error.',
      '- DO NOT run `gh issue list` or `gh issue view`.',
      '- DO NOT create tasks or use the task/actor tools.',
      '- DO NOT implement new features — only fix the specific error shown above.',
      '- Max 500 lines per file.',
      '- Do not add comments unless asked.',
      '- Do NOT run `git commit`, `git add`, or `git push` under ANY circumstances.',
      '- The processor handles all git operations after you finish.',
      '- Just make code changes and run the verification commands above.',
    );

    const fixPrompt = promptParts.join('\n');

    const escapedPrompt = fixPrompt
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"')
      .replace(/\n/g, '\\n');

    cleanWorkdir(cwd);
    execFileSync('git', ['fetch', 'origin'], { encoding: 'utf-8', cwd });
    execFileSync(
      'git',
      ['checkout', '-B', branchName, `origin/${branchName}`],
      { encoding: 'utf-8', cwd },
    );
    try {
      execFileSync('git', ['config', 'core.hooksPath', '/dev/null'], {
        encoding: 'utf-8',
        cwd,
      });
    } catch {
      // ignore
    }

    deps.git.installDeps(cwd);

    const cli = 'opencode';
    const runArgs = [
      'run',
      escapedPrompt,
      '-m',
      'opencode/mimo-v2.5-free',
      '--dangerously-skip-permissions',
    ];
    await spawnAsync(cli, runArgs, {
      cwd,
      timeout: 900_000,
      env: { HUSKY: '0' },
      onTimeoutApproaching: async () => {
        await deps.notificationService.publish({
          jobId: `timeout-ci-${prNumber}`,
          issueNum: prNumber,
          engine,
          success: true,
          message: `AI engine is taking longer than expected on CI fix for PR #${prNumber}. Continue or abort?`,
          timestamp: Date.now(),
          type: 'timeout-prompt',
        });
        return deps.notificationService.waitForTimeoutResponse(
          `timeout-ci-${prNumber}`,
          3 * 60 * 1000,
        );
      },
    }).catch((err) => {
      deps.logger.warn(
        `AI engine finished with error: ${(err as Error).message} — checking for partial changes`,
      );
    });

    execFileSync('git', ['add', '-A'], { encoding: 'utf-8', cwd });

    let hasChanges = false;
    try {
      execFileSync('git', ['diff', '--cached', '--quiet'], {
        encoding: 'utf-8',
        cwd,
      });
    } catch {
      hasChanges = true;
    }

    if (!hasChanges) {
      return {
        success: true,
        message:
          'No changes needed — CI failures may require manual investigation',
      };
    }

    execFileSync(
      'git',
      ['commit', '--no-verify', '-m', 'fix: resolve CI failures'],
      { encoding: 'utf-8', cwd },
    );

    deps.logger.log(
      `CI fixes committed on ${branchName} — processor will push`,
    );

    return {
      success: true,
      message: `Fixes committed on ${branchName}`,
      branchName,
    };
  } catch (err) {
    return {
      success: false,
      message: `CI fix failed: ${(err as Error).message}`,
    };
  }
}
