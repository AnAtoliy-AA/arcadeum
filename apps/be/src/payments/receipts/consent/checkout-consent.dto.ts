import { Equals } from 'class-validator';

/**
 * Explicit consents required before a real-money purchase of digital
 * content. Both must be literally `true`: the client renders unticked
 * checkboxes / an acknowledgement and only sends this after the buyer acts.
 */
export class CheckoutConsentDto {
  /** Immediate delivery requested; 14-day withdrawal right waived. */
  @Equals(true, { message: 'checkout.immediateDeliveryRequired' })
  acceptImmediateDelivery!: boolean;

  /** Buyer saw the "no real-world value, no cash-out" notice. */
  @Equals(true, { message: 'checkout.virtualCurrencyNoticeRequired' })
  acknowledgeVirtualCurrency!: boolean;
}
