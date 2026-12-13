/**
 * Every real-money and crypto purchase endpoint is gated by the MINORS
 * AgePolicy capabilities (purchases / crypto), on top of the JWT guard.
 */
jest.mock('../solana/lib/solana-pay.service', () => ({
  SolanaPayService: class {},
}));
jest.mock('../solana/solana.service', () => ({ SolanaService: class {} }));

import { AGE_CAPABILITY_KEY } from '../age-policy/age-capability.guard';
import { GemPurchasesController } from '../gems/controllers/gem-purchases.controller';
import { ShopController } from '../shop/shop.controller';
import { SolanaController } from '../solana/solana.controller';
import { SolanaPayController } from '../solana/solana-pay.controller';
import { ArcRiskAckController } from './receipts/consent/arc-risk-ack.controller';

function capabilityOf(proto: object, method: string): unknown {
  const handler: unknown = Reflect.get(proto, method);
  return typeof handler === 'function'
    ? Reflect.getMetadata(AGE_CAPABILITY_KEY, handler)
    : undefined;
}

describe('age capability gates on payment endpoints', () => {
  it.each([
    [GemPurchasesController.prototype, 'create', 'purchases'],
    [GemPurchasesController.prototype, 'purchaseWithArc', 'crypto'],
    [ShopController.prototype, 'purchaseWithWallet', 'crypto'],
    [SolanaController.prototype, 'verifyTransaction', 'crypto'],
    [SolanaPayController.prototype, 'create', 'crypto'],
    [ArcRiskAckController.prototype, 'acknowledge', 'crypto'],
  ] as const)('%#: %s requires %s', (proto, method, capability) => {
    expect(capabilityOf(proto, method)).toBe(capability);
  });

  it('leaves read-only endpoints ungated', () => {
    expect(
      capabilityOf(GemPurchasesController.prototype, 'pending'),
    ).toBeUndefined();
    expect(
      capabilityOf(ArcRiskAckController.prototype, 'status'),
    ).toBeUndefined();
  });
});
