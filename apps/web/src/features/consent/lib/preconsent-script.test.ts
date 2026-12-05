import { afterEach, describe, expect, it } from 'vitest';
import { CONSENT_STORED_ATTR, PRECONSENT_SCRIPT } from './preconsent-script';

function run() {
  // Same string the layout inlines into <head>.
  new Function(PRECONSENT_SCRIPT)();
}

afterEach(() => {
  document.documentElement.removeAttribute(CONSENT_STORED_ATTR);
  document.cookie = 'arcadeum_consent=; path=/; max-age=0';
  document.cookie = 'other_arcadeum_consent=; path=/; max-age=0';
});

describe('pre-consent head script', () => {
  it('flags <html> when a consent cookie is stored', () => {
    document.cookie = 'arcadeum_consent=x; path=/';
    run();
    expect(document.documentElement.hasAttribute(CONSENT_STORED_ATTR)).toBe(
      true,
    );
  });

  it('leaves <html> alone on a first visit', () => {
    document.cookie = 'other_arcadeum_consent=x; path=/';
    run();
    expect(document.documentElement.hasAttribute(CONSENT_STORED_ATTR)).toBe(
      false,
    );
  });
});
