import { toPrivateProfile, type PublicProfile } from './public-profile';

describe('toPrivateProfile', () => {
  it('keeps only room-visible fields and flags the profile private', () => {
    const profile: PublicProfile = {
      id: 'u1',
      username: 'kid',
      displayName: 'Kid',
      role: 'free',
      xp: 900,
      level: 7,
      prestige: 1,
      equippedAvatarId: 'a',
      equippedBadgeId: 'b',
      equippedNameColorId: 'c',
      equippedFrameId: 'f',
      equippedAuraId: 'au',
      equippedBannerId: 'bn',
      countryCode: 'de',
      createdAt: '2026-01-01T00:00:00.000Z',
    };
    expect(toPrivateProfile(profile)).toEqual({
      ...profile,
      xp: 0,
      level: 1,
      prestige: 0,
      equippedBadgeId: null,
      equippedNameColorId: null,
      equippedAuraId: null,
      equippedBannerId: null,
      countryCode: null,
      createdAt: null,
      isPrivate: true,
    });
  });
});
