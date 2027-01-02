import { GuestSessionService } from './guest-session.service';
import { GUEST_ID_REGEX, verifyGuestSignature } from './guest-id.util';

const SECRET = 'c'.repeat(40);

function build(secret = SECRET) {
  const taken = new Set<string>();
  const claims = {
    create: jest.fn(({ guestId }: { guestId: string }) => {
      if (taken.has(guestId)) {
        return Promise.reject(
          Object.assign(new Error('E11000 duplicate key'), { code: 11000 }),
        );
      }
      taken.add(guestId);
      return Promise.resolve({});
    }),
  };
  const config = { get: jest.fn().mockReturnValue(secret) };
  const service = new GuestSessionService(config as never, claims as never);
  return { service, claims };
}

describe('GuestSessionService', () => {
  it('mints a signed id for a brand new guest', async () => {
    const { service } = build();
    const out = await service.issue();
    expect(out.anonymousId).toMatch(GUEST_ID_REGEX);
    expect(out.origin).toBe('new');
    expect(verifyGuestSignature(out.anonymousId, out.signature, SECRET)).toBe(
      true,
    );
  });

  it('adopts a legacy id once so the guest keeps local data', async () => {
    const { service } = build();
    const legacy = 'anon_0123456789abcdef';
    const first = await service.issue(legacy);
    expect(first).toMatchObject({ anonymousId: legacy, origin: 'legacy' });
    expect(verifyGuestSignature(legacy, first.signature, SECRET)).toBe(true);
  });

  it('does not hand the same legacy id to a second caller', async () => {
    const { service } = build();
    const legacy = 'anon_0123456789abcdef';
    await service.issue(legacy);
    const second = await service.issue(legacy);
    expect(second.anonymousId).not.toBe(legacy);
    expect(second.origin).toBe('new');
  });

  it('returns an empty signature when no secret is configured (dev, test)', async () => {
    const { service } = build('');
    expect((await service.issue()).signature).toBe('');
  });

  it('rethrows unexpected database errors', async () => {
    const { service, claims } = build();
    claims.create.mockRejectedValueOnce(new Error('db down'));
    await expect(service.issue()).rejects.toThrow('db down');
  });
});
