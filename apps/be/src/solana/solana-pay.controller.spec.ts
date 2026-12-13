// The real service imports @solana/web3.js (ESM); the controller only needs its type.
jest.mock('./lib/solana-pay.service', () => ({ SolanaPayService: class {} }));

import { ForbiddenException } from '@nestjs/common';
import { SolanaPayController } from './solana-pay.controller';
import type { SolanaPayService } from './lib/solana-pay.service';
import type { CheckoutConsentService } from '../payments/receipts/consent/checkout-consent.service';
import type { CreateSolanaPayDto } from './dto/create-solana-pay.dto';

const DTO: CreateSolanaPayDto = {
  amount: 80,
  tokenAddress: 'MINT',
  purpose: 'gems',
  subjectId: 'pkg-1',
  acceptImmediateDelivery: true,
  acknowledgeVirtualCurrency: true,
};

function build(acknowledged: boolean) {
  const createPaymentRequest = jest.fn().mockReturnValue({
    sessionId: 'sess-1',
    solanaPayUrl: 'solana:x',
    amount: 80,
    tokenAddress: 'MINT',
    recipient: 'R',
    reference: 'REF',
  });
  const record = jest.fn().mockResolvedValue({});
  const assertArcRiskAcknowledged = jest.fn(() =>
    acknowledged
      ? Promise.resolve()
      : Promise.reject(
          new ForbiddenException({ code: 'ARC_RISK_ACK_REQUIRED' }),
        ),
  );
  const controller = new SolanaPayController(
    { createPaymentRequest } as unknown as SolanaPayService,
    { record, assertArcRiskAcknowledged } as unknown as CheckoutConsentService,
  );
  return { controller, createPaymentRequest, record };
}

const req = { user: { userId: 'user-1' } } as Parameters<
  SolanaPayController['create']
>[0];

describe('SolanaPayController.create', () => {
  it('refuses to create a payment request before the ARC risk acknowledgement', async () => {
    const { controller, createPaymentRequest, record } = build(false);
    await expect(controller.create(req, DTO)).rejects.toMatchObject({
      response: { code: 'ARC_RISK_ACK_REQUIRED' },
    });
    expect(createPaymentRequest).not.toHaveBeenCalled();
    expect(record).not.toHaveBeenCalled();
  });

  it('creates the request and stores the checkout consent against the session', async () => {
    const { controller, createPaymentRequest, record } = build(true);
    const res = await controller.create(req, DTO);
    expect(res.sessionId).toBe('sess-1');
    expect(createPaymentRequest).toHaveBeenCalledWith('user-1', 80, 'MINT');
    expect(record).toHaveBeenCalledWith({
      userId: 'user-1',
      channel: 'arc',
      reference: 'sess-1',
      subjectKind: 'gems',
      subjectId: 'pkg-1',
    });
  });
});
