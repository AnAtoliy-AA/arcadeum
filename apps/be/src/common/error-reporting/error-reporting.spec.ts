import {
  buildEnvelope,
  buildEvent,
  createErrorReporter,
  dsnOrigin,
  parseDsn,
  scrubString,
  scrubValue,
} from '@arcadeum/games-core/error-reporting';
import {
  initErrorReporting,
  isErrorReportingEnabled,
  reportError,
  resetErrorReportingForTests,
} from './error-reporting';

const DSN = 'https://abc123publickey@errors.example.com/42';

describe('error reporting core', () => {
  describe('parseDsn', () => {
    it('parses a standard DSN', () => {
      expect(parseDsn(DSN)).toEqual({
        publicKey: 'abc123publickey',
        host: 'errors.example.com',
        protocol: 'https',
        projectId: '42',
        pathPrefix: '',
      });
      expect(dsnOrigin(DSN)).toBe('https://errors.example.com');
    });

    it('supports a path prefix and ignores a legacy secret', () => {
      const parsed = parseDsn('https://k:legacy@host.io/sentry/7');
      expect(parsed?.pathPrefix).toBe('/sentry');
      expect(parsed?.projectId).toBe('7');
      expect(parsed?.publicKey).toBe('k');
    });

    it.each([
      undefined,
      '',
      '  ',
      'not a dsn',
      'https://host/1',
      'ftp://k@h/1',
    ])('rejects %p', (value) => {
      expect(parseDsn(value)).toBeNull();
    });
  });

  describe('scrubbing', () => {
    it('removes JWTs, bearer tokens, emails, long secrets and query strings', () => {
      const jwt =
        'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dBjftJeZ4CVPmB92K27uhbUJU1p1r';
      const out = scrubString(
        `fail for a@b.com with Bearer abcdef123456789 ${jwt} at https://x.io/p?token=secret&a=1 key=0123456789abcdef0123456789abcdef01`,
      );
      expect(out).not.toContain('a@b.com');
      expect(out).not.toContain('abcdef123456789');
      expect(out).not.toContain('eyJ');
      expect(out).not.toContain('token=secret');
      expect(out).not.toContain('0123456789abcdef0123456789abcdef01');
      expect(out).toContain('https://x.io/p?[query-removed]');
    });

    it('drops sensitive keys at any depth and keeps harmless data', () => {
      const out = scrubValue({
        userId: 'u1',
        password: 'p',
        headers: { Authorization: 'Bearer x', 'x-request-id': 'r1' },
        nested: [{ refreshToken: 't', ok: 1 }],
        email: 'a@b.com',
      }) as Record<string, unknown>;
      expect(out.password).toBe('[redacted]');
      expect(out.email).toBe('[redacted]');
      expect((out.headers as Record<string, unknown>).Authorization).toBe(
        '[redacted]',
      );
      expect((out.headers as Record<string, unknown>)['x-request-id']).toBe(
        'r1',
      );
      expect(out.nested).toEqual([{ refreshToken: '[redacted]', ok: 1 }]);
      expect(out.userId).toBe('u1');
    });
  });

  describe('events', () => {
    it('builds a scrubbed event with path-only request url', () => {
      const event = buildEvent(
        new Error('boom for me@x.com'),
        { environment: 'staging', release: '1.0', platform: 'node', app: 'be' },
        {
          request: { method: 'POST', url: '/auth/login?token=abc&x=1' },
          tags: { password: 'p', route: 'login' },
          extra: { accessToken: 'zzz', count: 2 },
        },
        1_700_000_000_000,
      );
      expect(event.exception.values[0].value).toBe('boom for [email]');
      expect(event.request?.url).toBe('/auth/login');
      expect(event.tags).toEqual({
        app: 'be',
        password: '[redacted]',
        route: 'login',
      });
      expect(event.extra).toEqual({ accessToken: '[redacted]', count: 2 });
      expect(event.environment).toBe('staging');
      expect(JSON.stringify(event)).not.toContain('abc');
    });

    it('builds a three-line envelope', () => {
      const event = buildEvent(new Error('x'), {}, {}, 1);
      const lines = buildEnvelope(event, DSN, '2026-01-01T00:00:00.000Z').split(
        '\n',
      );
      expect(lines).toHaveLength(3);
      expect(JSON.parse(lines[1])).toEqual({ type: 'event' });
      expect((JSON.parse(lines[2]) as { event_id: string }).event_id).toBe(
        event.event_id,
      );
    });
  });

  describe('createErrorReporter', () => {
    const make = (
      overrides: Partial<Parameters<typeof createErrorReporter>[0]> = {},
    ) => {
      const calls: Array<{
        url: string;
        body: string;
        headers: Record<string, string>;
      }> = [];
      let t = 1_000;
      const reporter = createErrorReporter({
        dsn: DSN,
        transport: (url, init) => {
          calls.push({ url, body: init.body, headers: init.headers });
        },
        now: () => t,
        ...overrides,
      });
      return { reporter, calls, advance: (ms: number) => (t += ms) };
    };

    it('is a no-op without a DSN', () => {
      const { reporter, calls } = make({ dsn: undefined });
      expect(reporter.enabled).toBe(false);
      reporter.captureException(new Error('x'));
      expect(calls).toHaveLength(0);
    });

    it('posts an envelope to the project endpoint with the public key', () => {
      const { reporter, calls } = make();
      reporter.captureException(new Error('x'));
      expect(calls).toHaveLength(1);
      expect(calls[0].url).toBe('https://errors.example.com/api/42/envelope/');
      expect(calls[0].headers['X-Sentry-Auth']).toContain(
        'sentry_key=abc123publickey',
      );
    });

    it('deduplicates identical errors for a minute, then allows again', () => {
      const { reporter, calls, advance } = make();
      reporter.captureException(new Error('same'));
      reporter.captureException(new Error('same'));
      expect(calls).toHaveLength(1);
      advance(61_000);
      reporter.captureException(new Error('same'));
      expect(calls).toHaveLength(2);
    });

    it('caps events per minute', () => {
      const { reporter, calls } = make({ maxPerMinute: 3 });
      for (let i = 0; i < 10; i += 1)
        reporter.captureException(new Error(`e${i}`));
      expect(calls).toHaveLength(3);
    });

    it('swallows transport failures', async () => {
      const reporter = createErrorReporter({
        dsn: DSN,
        transport: () => Promise.reject(new Error('network down')),
      });
      expect(() => reporter.captureException(new Error('x'))).not.toThrow();
      await Promise.resolve();
      const sync = createErrorReporter({
        dsn: DSN,
        transport: () => {
          throw new Error('sync fail');
        },
      });
      expect(() => sync.captureException(new Error('y'))).not.toThrow();
    });
  });
});

describe('backend error reporting switch', () => {
  afterEach(() => resetErrorReportingForTests());

  it('is off by default and when the DSN is blank', () => {
    expect(isErrorReportingEnabled()).toBe(false);
    initErrorReporting({ dsn: '   ' });
    expect(isErrorReportingEnabled()).toBe(false);
    expect(() => reportError(new Error('x'))).not.toThrow();
  });

  it('turns on with a valid DSN and off again for an invalid one', () => {
    initErrorReporting({ dsn: DSN, environment: 'staging' });
    expect(isErrorReportingEnabled()).toBe(true);
    initErrorReporting({ dsn: 'garbage' });
    expect(isErrorReportingEnabled()).toBe(false);
  });
});
