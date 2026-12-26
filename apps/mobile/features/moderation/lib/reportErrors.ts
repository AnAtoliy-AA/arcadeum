export type ReportErrorKind = 'limit' | 'generic';

/** Map a failed report request status to the message the sheet should show. */
export function classifyReportStatus(status: number): ReportErrorKind {
  return status === 429 ? 'limit' : 'generic';
}

export class ModerationApiError extends Error {
  constructor(readonly status: number) {
    super(`moderation request failed (${status})`);
    this.name = 'ModerationApiError';
  }
}

export function classifyReportError(err: unknown): ReportErrorKind {
  return err instanceof ModerationApiError
    ? classifyReportStatus(err.status)
    : 'generic';
}
