import { validateEnv } from './env-validator';

const BASE: Record<string, string> = {
  MONGODB_OCI_URI: 'mongodb://localhost/x',
  AUTH_JWT_SECRET: 'j',
  OAUTH_WEB_CLIENT_ID: 'i',
  OAUTH_WEB_CLIENT_SECRET: 's',
};

describe('validateEnv ANONYMOUS_ID_SECRET', () => {
  const saved = { ...process.env };
  beforeEach(() => {
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    process.env = { ...saved, ...BASE };
    delete process.env.ANONYMOUS_ID_SECRET;
  });
  afterAll(() => {
    process.env = saved;
  });

  it('fails startup in production when the secret is empty or short', () => {
    process.env.NODE_ENV = 'production';
    expect(() => validateEnv()).toThrow(/ANONYMOUS_ID_SECRET/);
    process.env.ANONYMOUS_ID_SECRET = 'short';
    expect(() => validateEnv()).toThrow(/at least 32/);
  });

  it('accepts a long secret in production', () => {
    process.env.NODE_ENV = 'production';
    process.env.ANONYMOUS_ID_SECRET = 'e'.repeat(32);
    expect(() => validateEnv()).not.toThrow();
  });

  it('does not require it in dev or test', () => {
    for (const env of ['development', 'test', undefined]) {
      if (env) process.env.NODE_ENV = env;
      else delete process.env.NODE_ENV;
      expect(() => validateEnv()).not.toThrow();
    }
  });
});
