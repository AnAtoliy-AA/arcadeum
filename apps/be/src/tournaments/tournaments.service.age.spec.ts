import { Types } from 'mongoose';
import { TournamentsService } from './tournaments.service';
import { AgeRestrictedException } from '../age-policy/age-restricted.exception';
import type { AgePolicyService } from '../age-policy/age-policy.service';

const USER = new Types.ObjectId().toString();

function build(doc: Record<string, unknown>, allowed: boolean) {
  const model = {
    findById: jest.fn(() => ({ lean: () => Promise.resolve(doc) })),
    updateOne: jest.fn(() => Promise.resolve({ modifiedCount: 1 })),
    findOneAndUpdate: jest.fn(() => ({
      lean: () => Promise.resolve({ ...doc, registrations: [] }),
    })),
  };
  const agePolicy = {
    assertCan: jest.fn(() =>
      allowed
        ? Promise.resolve()
        : Promise.reject(
            new AgeRestrictedException('prize_tournaments', 'undeclared'),
          ),
    ),
  };
  const service = new TournamentsService(
    model as never,
    {} as never,
    {} as never,
    undefined,
    undefined,
    agePolicy as unknown as AgePolicyService,
  );
  return { service, agePolicy };
}

const base = {
  _id: new Types.ObjectId(),
  status: 'registration_open',
  registrations: [],
  maxPlayers: 8,
  entryFeeCoins: 0,
  prizePoolCoins: 0,
  prizeDescription: null,
};

describe('TournamentsService.register age policy', () => {
  it('blocks prize tournaments for users without the capability', async () => {
    const { service, agePolicy } = build(
      { ...base, prizePoolCoins: 500 },
      false,
    );
    await expect(
      service.register(String(base._id), USER, 'x'),
    ).rejects.toBeInstanceOf(AgeRestrictedException);
    expect(agePolicy.assertCan).toHaveBeenCalledWith(USER, 'prize_tournaments');
  });

  it('treats paid entry and prize text as prize tournaments', async () => {
    for (const extra of [
      { entryFeeCoins: 10 },
      { prizeDescription: 'Exclusive frame' },
    ]) {
      const { service } = build({ ...base, ...extra }, false);
      await expect(
        service.register(String(base._id), USER, 'x'),
      ).rejects.toBeInstanceOf(AgeRestrictedException);
    }
  });

  it('does not check free tournaments without prizes', async () => {
    const { service, agePolicy } = build({ ...base }, false);
    await service.register(String(base._id), USER, 'x').catch(() => undefined);
    expect(agePolicy.assertCan).not.toHaveBeenCalled();
  });
});
