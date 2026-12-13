import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';
import type { AuthenticatedUser } from '../auth/jwt/jwt.strategy';
import { GeoBlockGuard } from '../common/guards/geo-block.guard';
import { SolanaPayService } from './lib/solana-pay.service';
import { CreateSolanaPayDto } from './dto/create-solana-pay.dto';
import type { PaymentRequest, PaymentStatus } from './lib/solana-pay.service';
import { CheckoutConsentService } from '../payments/receipts/consent/checkout-consent.service';
import { RequireAgeCapability } from '../age-policy';

type AuthedReq = { user: AuthenticatedUser };

@Controller('solana/pay')
@UseGuards(JwtAuthGuard, GeoBlockGuard)
export class SolanaPayController {
  constructor(
    private readonly solanaPay: SolanaPayService,
    private readonly consent: CheckoutConsentService,
  ) {}

  @Post('create')
  @RequireAgeCapability('crypto')
  async create(
    @Req() req: AuthedReq,
    @Body() dto: CreateSolanaPayDto,
  ): Promise<PaymentRequest> {
    // ARC payments are irreversible: every gate runs before a payment
    // request (and its QR code) exists.
    await this.consent.assertArcRiskAcknowledged(req.user.userId);
    const request = this.solanaPay.createPaymentRequest(
      req.user.userId,
      dto.amount,
      dto.tokenAddress,
    );
    await this.consent.record({
      userId: req.user.userId,
      channel: 'arc',
      reference: request.sessionId,
      subjectKind: dto.purpose,
      subjectId: dto.subjectId,
    });
    return request;
  }

  @Get('status/:sessionId')
  async status(
    @Req() req: AuthedReq,
    @Param('sessionId') sessionId: string,
  ): Promise<PaymentStatus> {
    return this.solanaPay.checkPaymentStatus(req.user.userId, sessionId);
  }

  @Post('watch/:sessionId')
  watch(@Req() req: AuthedReq, @Param('sessionId') sessionId: string) {
    const registered = this.solanaPay.registerCallback(
      req.user.userId,
      sessionId,
      () => {},
    );
    return { watching: registered };
  }
}
