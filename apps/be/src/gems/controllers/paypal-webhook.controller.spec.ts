import { UnauthorizedException } from '@nestjs/common';
import { PaypalWebhookController } from './paypal-webhook.controller';
import { REFUNDED_FULL } from '../lib/__fixtures__/paypal-webhooks';

describe('PaypalWebhookController', () => {
  const headers = { 'paypal-transmission-id': 'x' };

  it('rejects an event whose signature does not verify, without touching state', async () => {
    const paypal = {
      verifyWebhookSignature: jest.fn().mockResolvedValue(false),
    };
    const refunds = { handleEvent: jest.fn() };
    const ctl = new PaypalWebhookController(paypal as never, refunds as never);
    await expect(ctl.receive(headers, REFUNDED_FULL)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(refunds.handleEvent).not.toHaveBeenCalled();
  });

  it('applies a verified event', async () => {
    const paypal = {
      verifyWebhookSignature: jest.fn().mockResolvedValue(true),
    };
    const refunds = {
      handleEvent: jest.fn().mockResolvedValue({ handled: true }),
    };
    const ctl = new PaypalWebhookController(paypal as never, refunds as never);
    await expect(ctl.receive(headers, REFUNDED_FULL)).resolves.toEqual({
      received: true,
      handled: true,
    });
    expect(paypal.verifyWebhookSignature).toHaveBeenCalledWith(
      headers,
      REFUNDED_FULL,
    );
  });
});
