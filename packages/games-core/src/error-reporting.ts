/**
 * Dependency-free, Sentry-compatible error reporting shared by the backend and
 * the web app (browser and Node). It speaks the Sentry "envelope" ingest
 * protocol with plain `fetch`, so it works with Sentry, GlitchTip, Bugsink and
 * any other compatible server, and ships no SDK.
 *
 * Design rules:
 *  - OFF unless a DSN is configured. No DSN means every call is a no-op.
 *  - PII and secrets are scrubbed before anything leaves the process: tokens,
 *    passwords, cookies, authorization headers, emails, JWTs, long secrets and
 *    URL query strings (see `scrubValue` / `scrubString`).
 *  - Never throws and never blocks the caller. Network failures are swallowed.
 *  - Noise is bounded: identical errors are deduplicated for a minute and the
 *    total is capped per minute.
 *
 * Framework-free: no imports. The transport is injected so tests need no
 * network and callers pass their own `fetch`.
 */

export interface ParsedDsn {
  publicKey: string;
  host: string;
  protocol: string;
  projectId: string;
  /** Path prefix before `/api/<project>/` (self-hosted installs under a path). */
  pathPrefix: string;
}

export type ErrorTransport = (
  url: string,
  init: { method: 'POST'; headers: Record<string, string>; body: string },
) => unknown;

export interface ErrorReporterOptions {
  dsn: string | undefined;
  /** e.g. `staging` or `production`. */
  environment?: string;
  /** Build or version identifier. */
  release?: string;
  /** `node` or `javascript`. */
  platform?: 'node' | 'javascript';
  /** Short name of the emitting app, sent as the `app` tag (`be`, `web`). */
  app?: string;
  transport: ErrorTransport;
  /** Events allowed per minute in total. Default 30. */
  maxPerMinute?: number;
  now?: () => number;
}

export interface CaptureContext {
  /** Free-form tags (values are scrubbed). */
  tags?: Record<string, string>;
  /** Extra structured data (scrubbed). */
  extra?: Record<string, unknown>;
  /** Request method and path (the query string is always dropped). */
  request?: { method?: string; url?: string };
  /** `error` (default), `warning`, `fatal`. */
  level?: 'error' | 'warning' | 'fatal';
}

export interface ErrorReporter {
  readonly enabled: boolean;
  captureException(error: unknown, context?: CaptureContext): void;
}

/* ------------------------------ DSN parsing ------------------------------ */

/** Parses `https://<key>@host[/prefix]/<projectId>`. Returns null if invalid. */
export function parseDsn(dsn: string | undefined): ParsedDsn | null {
  const raw = dsn?.trim();
  if (!raw) return null;
  const match =
    /^(https?):\/\/([^:@/\s]+)(?::[^@/\s]*)?@([^/\s]+)((?:\/[^/\s]+)*)\/(\d+)$/.exec(
      raw,
    );
  if (!match) return null;
  const [, protocol, publicKey, host, pathPrefix, projectId] = match;
  return { protocol, publicKey, host, pathPrefix, projectId };
}

/** Origin (`https://host`) of a DSN, for CSP connect-src. Null if invalid. */
export function dsnOrigin(dsn: string | undefined): string | null {
  const parsed = parseDsn(dsn);
  return parsed ? `${parsed.protocol}://${parsed.host}` : null;
}

/* -------------------------------- scrubbing ------------------------------- */

const REDACTED = '[redacted]';

const SENSITIVE_KEY =
  /pass(word|wd)?|secret|token|authorization|auth|cookie|session|credential|api[-_]?key|private|signature|jwt|bearer|email|phone|address|ssn|card|cvv|iban|birth|seed|mnemonic|wallet/i;

const JWT = /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{4,}\.[A-Za-z0-9_-]{4,}\b/g;
const BEARER = /\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{8,}/gi;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
/** Long opaque strings (hex ids, base58/base64 keys). 32+ chars of key alphabet. */
const LONG_SECRET = /\b[A-Za-z0-9_-]{32,}\b/g;
const URL_QUERY = /(\bhttps?:\/\/[^\s?#"'<>]+|\B\/[^\s?#"'<>]*)\?[^\s#"'<>]*/g;

/** Redacts secrets and personal data inside a free-form string. */
export function scrubString(input: string): string {
  return input
    .replace(URL_QUERY, '$1?[query-removed]')
    .replace(JWT, REDACTED)
    .replace(BEARER, '$1 [redacted]')
    .replace(EMAIL, '[email]')
    .replace(LONG_SECRET, REDACTED);
}

/** Scrubs any JSON-like value: sensitive keys are dropped, strings are cleaned. */
export function scrubValue(value: unknown, depth = 0): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') return scrubString(value);
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  if (depth > 6) return '[truncated]';
  if (Array.isArray(value)) {
    return value.slice(0, 50).map((v) => scrubValue(v, depth + 1));
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, v] of Object.entries(value as Record<string, unknown>)) {
      out[key] = SENSITIVE_KEY.test(key) ? REDACTED : scrubValue(v, depth + 1);
    }
    return out;
  }
  return String(value);
}

/* ------------------------------ event building ---------------------------- */

interface StackFrame {
  filename?: string;
  function?: string;
  lineno?: number;
  colno?: number;
}

function parseStack(stack: string | undefined): StackFrame[] {
  if (!stack) return [];
  const frames: StackFrame[] = [];
  for (const line of stack.split('\n').slice(1, 60)) {
    const m =
      /^\s*at\s+(?:(.*?)\s+\()?(.*?):(\d+):(\d+)\)?\s*$/.exec(line) ??
      /^\s*(.*?)@(.*?):(\d+):(\d+)\s*$/.exec(line);
    if (m) {
      frames.push({
        function: m[1] || '<anonymous>',
        filename: scrubString(m[2]),
        lineno: Number(m[3]),
        colno: Number(m[4]),
      });
    }
  }
  // Sentry expects the oldest frame first.
  return frames.reverse();
}

function eventId(): string {
  let id = '';
  for (let i = 0; i < 32; i += 1) {
    id += Math.floor(Math.random() * 16).toString(16);
  }
  return id;
}

function describe(error: unknown): {
  type: string;
  value: string;
  stack?: string;
} {
  if (error instanceof Error) {
    return {
      type: error.name || 'Error',
      value: error.message,
      stack: error.stack,
    };
  }
  if (typeof error === 'string') return { type: 'Error', value: error };
  try {
    return {
      type: 'NonError',
      value: JSON.stringify(scrubValue(error)) ?? 'unknown',
    };
  } catch {
    return { type: 'NonError', value: 'unserializable value' };
  }
}

/** Path only: drops query string and fragment, scrubs the rest. */
function safeUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  const noQuery = url.split(/[?#]/)[0];
  return scrubString(noQuery);
}

export interface SentryEvent {
  event_id: string;
  timestamp: number;
  platform: string;
  level: string;
  environment?: string;
  release?: string;
  tags: Record<string, string>;
  exception: {
    values: Array<{
      type: string;
      value: string;
      stacktrace?: { frames: StackFrame[] };
    }>;
  };
  request?: { method?: string; url?: string };
  extra?: Record<string, unknown>;
}

export function buildEvent(
  error: unknown,
  options: Pick<
    ErrorReporterOptions,
    'environment' | 'release' | 'platform' | 'app'
  >,
  context: CaptureContext = {},
  nowMs = Date.now(),
): SentryEvent {
  const d = describe(error);
  const tags: Record<string, string> = {};
  if (options.app) tags.app = options.app;
  for (const [k, v] of Object.entries(context.tags ?? {})) {
    tags[k] = SENSITIVE_KEY.test(k) ? REDACTED : scrubString(String(v));
  }
  const event: SentryEvent = {
    event_id: eventId(),
    timestamp: nowMs / 1000,
    platform: options.platform ?? 'node',
    level: context.level ?? 'error',
    environment: options.environment,
    release: options.release,
    tags,
    exception: {
      values: [
        {
          type: d.type,
          value: scrubString(d.value).slice(0, 1000),
          stacktrace: { frames: parseStack(d.stack) },
        },
      ],
    },
  };
  if (context.request) {
    event.request = {
      method: context.request.method,
      url: safeUrl(context.request.url),
    };
  }
  if (context.extra) {
    event.extra = scrubValue(context.extra) as Record<string, unknown>;
  }
  return event;
}

export function buildEnvelope(
  event: SentryEvent,
  dsn: string,
  nowIso = new Date().toISOString(),
): string {
  return [
    JSON.stringify({ event_id: event.event_id, sent_at: nowIso, dsn }),
    JSON.stringify({ type: 'event' }),
    JSON.stringify(event),
  ].join('\n');
}

/* --------------------------------- reporter -------------------------------- */

const NOOP_REPORTER: ErrorReporter = {
  enabled: false,
  captureException: () => undefined,
};

export function createErrorReporter(
  options: ErrorReporterOptions,
): ErrorReporter {
  const parsed = parseDsn(options.dsn);
  if (!parsed || !options.dsn) return NOOP_REPORTER;

  const dsn = options.dsn.trim();
  const url = `${parsed.protocol}://${parsed.host}${parsed.pathPrefix}/api/${parsed.projectId}/envelope/`;
  const now = options.now ?? (() => Date.now());
  const maxPerMinute = options.maxPerMinute ?? 30;
  const seen = new Map<string, number>();
  let windowStart = now();
  let sentInWindow = 0;

  return {
    enabled: true,
    captureException(error, context) {
      try {
        const t = now();
        if (t - windowStart >= 60_000) {
          windowStart = t;
          sentInWindow = 0;
          for (const [key, at] of seen) if (t - at >= 60_000) seen.delete(key);
        }
        if (sentInWindow >= maxPerMinute) return;

        const event = buildEvent(error, options, context, t);
        const first = event.exception.values[0];
        const key = `${first.type}:${first.value}:${event.request?.url ?? ''}`;
        const last = seen.get(key);
        if (last !== undefined && t - last < 60_000) return;
        seen.set(key, t);
        if (seen.size > 200) seen.clear();
        sentInWindow += 1;

        const result = options.transport(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-sentry-envelope',
            'X-Sentry-Auth': `Sentry sentry_version=7, sentry_client=arcadeum-lite/1.0, sentry_key=${parsed.publicKey}`,
          },
          body: buildEnvelope(event, dsn, new Date(t).toISOString()),
        });
        if (
          result &&
          typeof (result as Promise<unknown>).catch === 'function'
        ) {
          (result as Promise<unknown>).catch(() => undefined);
        }
      } catch {
        // Error reporting must never break the app.
      }
    },
  };
}
