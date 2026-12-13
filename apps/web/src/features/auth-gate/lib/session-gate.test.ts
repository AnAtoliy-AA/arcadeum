import { describe, expect, it } from 'vitest';
import {
  hasPaymentSession,
  parseResumeIntent,
  resumeIntent,
  withResumeIntent,
} from './session-gate';

describe('hasPaymentSession (purchase guard)', () => {
  it('signed out: no token, no user', () => {
    expect(hasPaymentSession({})).toBe(false);
    expect(hasPaymentSession({ accessToken: null, userId: null })).toBe(false);
  });

  it('guest (anonymous id) never counts as a session', () => {
    expect(hasPaymentSession({ userId: 'anon_1234-abcd' })).toBe(false);
    expect(
      hasPaymentSession({ userId: 'anon_1234-abcd', accessToken: 'tok' }),
    ).toBe(false);
  });

  it('signed in with an access token', () => {
    expect(hasPaymentSession({ accessToken: 'tok', userId: 'u1' })).toBe(true);
  });

  it('trusts the server cookie check during the token restore window', () => {
    expect(hasPaymentSession({ serverAuthenticated: true })).toBe(true);
  });

  it('a persisted userId alone counts only when the server did not say no', () => {
    expect(hasPaymentSession({ userId: 'u1' })).toBe(true);
    expect(
      hasPaymentSession({ userId: 'u1', serverAuthenticated: false }),
    ).toBe(false);
    expect(
      hasPaymentSession({
        userId: 'u1',
        accessToken: 'tok',
        serverAuthenticated: false,
      }),
    ).toBe(true);
  });
});

describe('resume intents', () => {
  it('round-trips kind and subject', () => {
    expect(parseResumeIntent(resumeIntent('arc', 'avatar-fox'))).toEqual({
      kind: 'arc',
      subjectId: 'avatar-fox',
    });
    expect(parseResumeIntent('gems-paypal:pkg_1')).toEqual({
      kind: 'gems-paypal',
      subjectId: 'pkg_1',
    });
  });

  it('rejects unknown kinds and unsafe ids', () => {
    expect(parseResumeIntent('steal:x')).toBeNull();
    expect(parseResumeIntent('arc:')).toBeNull();
    expect(parseResumeIntent('arc:<script>')).toBeNull();
    expect(parseResumeIntent(null)).toBeNull();
    expect(parseResumeIntent('arc')).toBeNull();
  });

  it('sets, replaces and clears the resume param, keeping other params', () => {
    expect(withResumeIntent('/en/shop', 'arc:a')).toBe(
      '/en/shop?resume=arc%3Aa',
    );
    expect(withResumeIntent('/en/shop?tab=x&resume=buy:b#top', 'arc:a')).toBe(
      '/en/shop?tab=x&resume=arc%3Aa#top',
    );
    expect(withResumeIntent('/en/shop?resume=arc%3Aa', null)).toBe('/en/shop');
  });
});
