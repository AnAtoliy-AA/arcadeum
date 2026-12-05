import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../auth/jwt/jwt.guard';
import type { AuthenticatedUser } from '../../../auth/jwt/jwt.strategy';
import { ArcRiskAckDto } from './arc-risk-ack.dto';
import {
  CheckoutConsentService,
  type ArcRiskAckStatus,
} from './checkout-consent.service';
import { RequireAgeCapability } from '../../../age-policy';

/** The signed-in user's ARC risk acknowledgement (required before paying with ARC). */
@Controller('payments/arc-risk-ack')
@UseGuards(JwtAuthGuard)
export class ArcRiskAckController {
  constructor(private readonly consent: CheckoutConsentService) {}

  @Get()
  status(@Req() req: { user: AuthenticatedUser }): Promise<ArcRiskAckStatus> {
    return this.consent.arcRiskStatus(req.user.userId);
  }

  @Post()
  @RequireAgeCapability('crypto')
  acknowledge(
    @Req() req: { user: AuthenticatedUser },
    // Validation is the point: all three flags must be literally true.
    @Body() _dto: ArcRiskAckDto,
  ): Promise<ArcRiskAckStatus> {
    return this.consent.acknowledgeArcRisk(req.user.userId);
  }
}
