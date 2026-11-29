/**
 * TournamentsService.register: compliance gate for paid entry.
 */
import { ForbiddenException } from '@nestjs/common';
import type { Connection, Model } from 'mongoose';
import {
  buildConnection,
  buildDoc,
  buildModel,
  buildWalletService,
  oid,
} from './tournaments.service.spec';
import { TournamentsService } from './tournaments.service';
import type { TournamentEntryPolicy } from './lib/tournament-entry-policy';
import type { TournamentDocument } from './schemas/tournament.schema';
import type { WalletService } from '../wallet/wallet.service';

function setup(entryFeeCoins: number, allowed: boolean) {
  const model = buildModel();
  const wallet = buildWalletService();
  const connection = buildConnection();
  const assertPaidEntryAllowed = jest.fn(() =>
    allowed
      ? Promise.resolve()
      : Promise.reject(
          new ForbiddenException({ code: 'PAID_ENTRY_REGION_BLOCKED' }),
        ),
  );
  const policy = {
    assertPaidEntryAllowed,
  } as unknown as TournamentEntryPolicy;
  const id = oid();
  model.findById.mockReturnValue({
    lean: jest
      .fn()
      .mockResolvedValue(
        buildDoc({ _id: id, status: 'registration_open', entryFeeCoins }),
      ),
  });
  model.findByIdAndUpdate.mockResolvedValue({});
  // Mocks only cover the members the service touches in register().
  const service = new TournamentsService(
    model as unknown as Model<TournamentDocument>,
    connection as unknown as Connection,
    wallet as unknown as WalletService,
    undefined,
    policy,
  );
  return { service, wallet, assertPaidEntryAllowed, id: id.toString() };
}

describe('TournamentsService.register: paid entry policy', () => {
  it('blocks a paid entry before any wallet debit', async () => {
    const { service, wallet, assertPaidEntryAllowed, id } = setup(50, false);
    await expect(
      service.register(id, oid().toString(), null, '9.9.9.9'),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(assertPaidEntryAllowed).toHaveBeenCalledWith('9.9.9.9');
    expect(wallet.debit).not.toHaveBeenCalled();
  });

  it('never consults the policy for free tournaments', async () => {
    const { service, assertPaidEntryAllowed, id } = setup(0, false);
    await expect(
      service.register(id, oid().toString(), null, '9.9.9.9'),
    ).resolves.toEqual({ ok: true, waitlist: false });
    expect(assertPaidEntryAllowed).not.toHaveBeenCalled();
  });
});
