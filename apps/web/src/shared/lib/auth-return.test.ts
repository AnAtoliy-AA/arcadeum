import { beforeEach, describe, expect, it } from 'vitest';
import {
  buildSignInHref,
  consumeReturnTo,
  peekReturnTo,
  rememberReturnTo,
  sanitizeReturnTo,
} from './auth-return';

describe('sanitizeReturnTo', () => {
  it('keeps same-origin paths with query and hash', () => {
    expect(sanitizeReturnTo('/en/shop?resume=arc%3Aa#x')).toBe(
      '/en/shop?resume=arc%3Aa#x',
    );
  });

  it.each([
    'https://evil.example/x',
    '//evil.example',
    '/\\evil.example',
    'javascript:alert(1)',
    'shop',
    '/en/shop\n',
    '',
  ])('rejects open-redirect or malformed value %j', (value) => {
    expect(sanitizeReturnTo(value)).toBeNull();
  });

  it.each([
    '/auth',
    '/en/auth',
    '/fr/connexion',
    '/ru/vhod/callback',
    '/es/acceso?x=1',
  ])('never returns to the auth page itself (%s)', (value) => {
    expect(sanitizeReturnTo(value)).toBeNull();
  });
});

describe('buildSignInHref', () => {
  it('encodes the return path', () => {
    expect(buildSignInHref('/en/shop?resume=arc%3Aa')).toBe(
      '/auth?returnTo=%2Fen%2Fshop%3Fresume%3Darc%253Aa',
    );
  });

  it('falls back to plain /auth for unsafe targets', () => {
    expect(buildSignInHref('//evil.example')).toBe('/auth');
    expect(buildSignInHref(null)).toBe('/auth');
  });
});

describe('return-to storage (survives OAuth round-trips)', () => {
  beforeEach(() => window.sessionStorage.clear());

  it('remembers, peeks and consumes once', () => {
    rememberReturnTo('/en/shop');
    expect(peekReturnTo()).toBe('/en/shop');
    expect(consumeReturnTo()).toBe('/en/shop');
    expect(consumeReturnTo()).toBeNull();
  });

  it('clears on an unsafe value and re-sanitises on read', () => {
    rememberReturnTo('/en/shop');
    rememberReturnTo('//evil.example');
    expect(peekReturnTo()).toBeNull();
    window.sessionStorage.setItem('arcadeum.auth.returnTo', 'https://evil');
    expect(consumeReturnTo()).toBeNull();
  });
});
