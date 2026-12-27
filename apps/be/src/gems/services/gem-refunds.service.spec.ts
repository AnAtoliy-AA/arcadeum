import { Types } from 'mongoose';
import { GemRefundsService } from './gem-refunds.service';
import {
  DISPUTE_CREATED,
  REFUNDED_FULL,
  REFUNDED_PARTIAL,
  REVERSED_NO_ORDER,
  UNRELATED,
} from '../lib/__fixtures__/paypal-webhooks';

interface FakePurchase {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  paypalOrderId: string;
  amountUsd: number;
  gems: number;
  status: string;
  refundedUsdCents: number;
  gemsReversed: number;
  gemsShortfall: number;
  webhookEventIds: string[];
}

type UpdateCall = [unknown, { $set: Record<string, unknown> }];

/** The $set of the nth updateOne call, typed so lint can follow the access. */
const setOf = (
  model: { updateOne: jest.Mock },
  index = 0,
): Record<string, unknown> =>
  (model.updateOne.mock.calls as UpdateCall[])[index][1].$set;

/** The gem amount of the nth wallet debit call. */
const debitAmount = (wallet: { debit: jest.Mock }, index = 0): unknown =>
  (wallet.debit.mock.calls as unknown[][])[index][2];

function make(
  opts: { gemsBalance?: number; purchase?: Partial<FakePurchase> | null } = {},
) {
  const purchase: FakePurchase | null =
    opts.purchase === null
      ? null
      : {
          _id: new Types.ObjectId(),
          userId: new Types.ObjectId(),
          paypalOrderId: 'ORDER17CHARS000001',
          amountUsd: 499,
          gems: 100,
          status: 'completed',
          refundedUsdCents: 0,
          gemsReversed: 0,
          gemsShortfall: 0,
          webhookEventIds: [],
          ...opts.purchase,
        };
  const purchaseModel = {
    findOne: jest.fn().mockResolvedValue(purchase),
    updateOne: jest.fn().mockResolvedValue({ matchedCount: 1 }),
  };
  const userModel = { updateOne: jest.fn().mockResolvedValue({}) };
  const paypal = {
    getCaptureOrderId: jest.fn().mockResolvedValue('ORDER17CHARS000001'),
  };
  const wallet = {
    findByIdempotencyKey: jest.fn().mockResolvedValue(null),
    getBalance: jest.fn().mockResolvedValue({ gems: opts.gemsBalance ?? 100 }),
    debit: jest.fn().mockResolvedValue({ delta: -1 }),
  };
  const receipts = { markRefund: jest.fn().mockResolvedValue(undefined) };
  const svc = new GemRefundsService(
    purchaseModel as never,
    userModel as never,
    paypal as never,
    wallet as never,
    receipts as never,
  );
  return { svc, purchaseModel, userModel, paypal, wallet, receipts, purchase };
}

describe('GemRefundsService', () => {
  it('ignores event types it does not handle', async () => {
    const { svc, wallet } = make();
    await expect(svc.handleEvent(UNRELATED)).resolves.toEqual({
      handled: false,
      reason: 'ignored_event_type',
    });
    expect(wallet.debit).not.toHaveBeenCalled();
  });

  it('full refund takes the gems back, marks purchase and receipt, no flag', async () => {
    const { svc, wallet, purchaseModel, receipts, userModel } = make();
    const out = await svc.handleEvent(REFUNDED_FULL);
    expect(out).toMatchObject({
      handled: true,
      gemsReversed: 100,
      gemsShortfall: 0,
    });
    expect(wallet.debit).toHaveBeenCalledWith(
      expect.any(String),
      'gems',
      100,
      'gem_purchase_reversal',
      `gem-clawback-${REFUNDED_FULL.id}`,
      expect.anything(),
    );
    const set = setOf(purchaseModel);
    expect(set).toMatchObject({ status: 'refunded', refundedUsdCents: 499 });
    expect(receipts.markRefund).toHaveBeenCalledWith(
      'ORDER17CHARS000001',
      'refunded',
    );
    expect(userModel.updateOne).not.toHaveBeenCalled();
  });

  it('partial refund takes back a proportional share', async () => {
    const { svc, wallet } = make();
    await svc.handleEvent(REFUNDED_PARTIAL);
    // 200 / 499 of 100 gems, rounded up
    expect(debitAmount(wallet)).toBe(41);
  });

  it('spent gems: takes what is left, records the shortfall and flags the user', async () => {
    const { svc, wallet, userModel, purchaseModel } = make({ gemsBalance: 30 });
    const out = await svc.handleEvent(REFUNDED_FULL);
    expect(out).toMatchObject({ gemsReversed: 30, gemsShortfall: 70 });
    expect(debitAmount(wallet)).toBe(30);
    expect(setOf(purchaseModel).gemsShortfall).toBe(70);
    expect(setOf(userModel).paymentFlaggedAt).toBeInstanceOf(Date);
  });

  it('empty wallet: no debit, full shortfall, user flagged', async () => {
    const { svc, wallet, userModel } = make({ gemsBalance: 0 });
    const out = await svc.handleEvent(REFUNDED_FULL);
    expect(wallet.debit).not.toHaveBeenCalled();
    expect(out).toMatchObject({ gemsReversed: 0, gemsShortfall: 100 });
    expect(userModel.updateOne).toHaveBeenCalled();
  });

  it('reversal resolves the order from the capture and flags the user', async () => {
    const { svc, paypal, userModel, receipts } = make();
    await svc.handleEvent(REVERSED_NO_ORDER);
    expect(paypal.getCaptureOrderId).toHaveBeenCalledWith('2GG279541U471931P');
    expect(userModel.updateOne).toHaveBeenCalled();
    expect(receipts.markRefund).toHaveBeenCalledWith(
      'ORDER17CHARS000001',
      'reversed',
    );
  });

  it('dispute marks the purchase disputed and flags the account', async () => {
    const { svc, purchaseModel, userModel, receipts } = make();
    await svc.handleEvent(DISPUTE_CREATED);
    expect(setOf(purchaseModel).status).toBe('disputed');
    expect(userModel.updateOne).toHaveBeenCalled();
    expect(receipts.markRefund).toHaveBeenCalledWith(
      'ORDER17CHARS000001',
      'disputed',
    );
  });

  it('a dispute after a full refund does not take gems twice', async () => {
    const { svc, wallet } = make({
      purchase: {
        status: 'refunded',
        refundedUsdCents: 499,
        gemsReversed: 100,
      },
    });
    await svc.handleEvent(DISPUTE_CREATED);
    expect(wallet.debit).not.toHaveBeenCalled();
  });

  it('replayed event is a no-op', async () => {
    const { svc, wallet } = make({
      purchase: { webhookEventIds: [REFUNDED_FULL.id as string] },
    });
    await expect(svc.handleEvent(REFUNDED_FULL)).resolves.toEqual({
      handled: false,
      reason: 'duplicate_event',
    });
    expect(wallet.debit).not.toHaveBeenCalled();
  });

  it('retry after a crash reuses the earlier debit instead of taking gems twice', async () => {
    const { svc, wallet } = make();
    wallet.findByIdempotencyKey.mockResolvedValue({ delta: -100 });
    const out = await svc.handleEvent(REFUNDED_FULL);
    expect(wallet.debit).not.toHaveBeenCalled();
    expect(out).toMatchObject({ handled: true, gemsReversed: 100 });
  });

  it('unknown order (a donation) and unfinished purchases are left alone', async () => {
    const none = make({ purchase: null });
    await expect(none.svc.handleEvent(REFUNDED_FULL)).resolves.toMatchObject({
      reason: 'not_a_gem_purchase',
    });
    const pending = make({ purchase: { status: 'pending' } });
    await expect(pending.svc.handleEvent(REFUNDED_FULL)).resolves.toMatchObject(
      {
        reason: 'purchase_not_completed',
      },
    );
    expect(pending.wallet.debit).not.toHaveBeenCalled();
  });
});
