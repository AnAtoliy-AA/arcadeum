import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';

const SIG = 'a'.repeat(64);
const LEGACY = 'anon_0123456789abcdef';

async function load() {
  vi.resetModules();
  return import('./guest-session');
}

describe('guest session bootstrap', () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = vi.fn();
  });

  it('offers an existing unsigned id once and stores the signed result', async () => {
    (fetch as Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        anonymousId: LEGACY,
        signature: SIG,
        origin: 'legacy',
      }),
    });
    const { ensureGuestSession, getAnonymousSignature } = await load();

    const session = await ensureGuestSession(LEGACY);

    expect(session).toEqual({ anonymousId: LEGACY, signature: SIG });
    expect(JSON.parse((fetch as Mock).mock.calls[0][1].body as string)).toEqual(
      {
        legacyAnonymousId: LEGACY,
      },
    );
    expect(getAnonymousSignature()).toBe(SIG);
    expect(localStorage.getItem('arcadeum_anon_id')).toBe(LEGACY);
  });

  it('keeps the new id when the server refused to adopt the legacy one', async () => {
    const fresh = 'anon_ffffffffffffffff';
    (fetch as Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ anonymousId: fresh, signature: SIG, origin: 'new' }),
    });
    const { ensureGuestSession } = await load();

    await ensureGuestSession(LEGACY);

    expect(localStorage.getItem('arcadeum_anon_id')).toBe(fresh);
  });

  it('does nothing when the id is already signed', async () => {
    localStorage.setItem('arcadeum_anon_sig', SIG);
    const { ensureGuestSession } = await load();
    expect(await ensureGuestSession(LEGACY)).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('never throws and does not retry on failure within one page load', async () => {
    (fetch as Mock).mockRejectedValue(new Error('offline'));
    const { ensureGuestSession } = await load();
    expect(await ensureGuestSession(LEGACY)).toBeNull();
    expect(await ensureGuestSession(LEGACY)).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('ignores a malformed stored signature', async () => {
    localStorage.setItem('arcadeum_anon_sig', 'nope');
    const { getAnonymousSignature } = await load();
    expect(getAnonymousSignature()).toBeNull();
  });
});
