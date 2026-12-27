import {
  Body,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { PaypalGateway } from '../../payments/lib/paypal.gateway';
import { GemRefundsService } from '../services/gem-refunds.service';
import type { PayPalWebhookEvent } from '../lib/paypal-refund-event';

/**
 * PayPal webhook receiver (refunds, reversals, disputes). Unauthenticated by
 * design: PayPal cannot send a user token. Trust comes only from PayPal's own
 * signature verification, so the body is never read before it succeeds. The
 * CSRF guard exempts this one path (see `csrf.guard.ts`).
 */
@Controller('payments/paypal')
export class PaypalWebhookController {
  constructor(
    private readonly paypal: PaypalGateway,
    private readonly refunds: GemRefundsService,
  ) {}

  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  async receive(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Body() event: PayPalWebhookEvent,
  ): Promise<{ received: true; handled: boolean }> {
    const ok = await this.paypal.verifyWebhookSignature(headers, event);
    if (!ok) throw new UnauthorizedException('paypal.webhookInvalid');
    const outcome = await this.refunds.handleEvent(event);
    return { received: true, handled: outcome.handled };
  }
}
