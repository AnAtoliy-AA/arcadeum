import { appendFileSync } from 'node:fs';
import type {
  FullResult,
  Reporter,
  TestCase,
  TestResult,
} from '@playwright/test/reporter';

interface Row {
  title: string;
  status: TestResult['status'];
  durationMs: number;
  error?: string;
}

const LABEL: Record<TestResult['status'], string> = {
  passed: 'PASS',
  failed: 'FAIL',
  timedOut: 'TIMEOUT',
  skipped: 'SKIP',
  interrupted: 'INTERRUPTED',
};

/** First line of an error, with ANSI colours stripped, capped for the table. */
function brief(message: string | undefined): string {
  const ansi = new RegExp(String.raw`\u001b\[[0-9;]*m`, 'g');
  const first = (message ?? '').replace(ansi, '').split('\n')[0] ?? '';
  return first.replace(/\|/g, '\\|').slice(0, 220);
}

/**
 * Writes a readable pass/fail table to the GitHub Actions job summary
 * ($GITHUB_STEP_SUMMARY) so a red run says which user journey broke without
 * opening logs. Outside CI it prints the same table to stdout.
 */
export default class SmokeSummaryReporter implements Reporter {
  private rows: Row[] = [];

  onTestEnd(test: TestCase, result: TestResult): void {
    // Keep only the final attempt of a retried test.
    this.rows = this.rows.filter((r) => r.title !== test.title);
    this.rows.push({
      title: test.title,
      status: result.status,
      durationMs: result.duration,
      error: result.error?.message,
    });
  }

  onEnd(result: FullResult): void {
    const failed = this.rows.filter(
      (r) => r.status === 'failed' || r.status === 'timedOut',
    );
    const headline =
      this.rows.length === 0
        ? 'NO journeys ran (suite did not start)'
        : failed.length === 0 && result.status === 'passed'
          ? 'all journeys passed'
          : `${failed.length} journey(s) FAILED`;
    const lines = [
      `## Staging smoke: ${headline}`,
      '',
      `Run status: **${result.status}**. Target: \`${process.env.SMOKE_BASE_URL ?? 'unset'}\``,
      '',
      '| Result | Journey | Time | First error line |',
      '| --- | --- | --- | --- |',
      ...this.rows.map(
        (r) =>
          `| ${LABEL[r.status]} | ${r.title} | ${(r.durationMs / 1000).toFixed(1)}s | ${brief(r.error)} |`,
      ),
      '',
    ];
    const text = lines.join('\n');
    const target = process.env.GITHUB_STEP_SUMMARY;
    if (target) appendFileSync(target, `${text}\n`);
    else console.log(`\n${text}`);
  }
}
