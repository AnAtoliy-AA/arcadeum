import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/jwt/jwt.guard';
import { GemPurchasesService } from '../services/gem-purchases.service';
import { CreateGemOrderDto } from '../dto/create-gem-order.dto';
import { PurchaseGemsWithArcDto } from '../dto/purchase-gems-with-arc.dto';
import { CheckoutConsentService } from '../../payments/receipts/consent/checkout-consent.service';
import type { AuthenticatedUser } from '../../auth/jwt/jwt.strategy';
import {
  GeoBlockGuard,
  PaymentsGeoGuard,
} from '../../common/guards/geo-block.guard';
import { RequireAgeCapability } from '../../age-policy';

@Controller('payments/gems/orders')
@UseGuards(JwtAuthGuard)
export class GemPurchasesController {
  constructor(
    private readonly service: GemPurchasesService,
    private readonly consent: CheckoutConsentService,
  ) {}

  @Post()
  @RequireAgeCapability('purchases')
  @UseGuards(PaymentsGeoGuard)
  async create(
    @Req() req: { user: AuthenticatedUser },
    @Body() dto: CreateGemOrderDto,
  ) {
    const order = await this.service.createOrder(
      req.user.userId,
      dto.packageId,
    );
    // The DTO already guarantees both consents are true; store them with
    // the order so the receipt can carry the record.
    await this.consent.record({
      userId: req.user.userId,
      channel: 'paypal_gems',
      reference: order.paypalOrderId,
      subjectKind: 'gems',
      subjectId: dto.packageId,
    });
    return order;
  }

  @Post('arc')
  @RequireAgeCapability('crypto')
  @UseGuards(GeoBlockGuard)
  purchaseWithArc(
    @Req() req: { user: AuthenticatedUser },
    @Body() dto: PurchaseGemsWithArcDto,
  ) {
    return this.service.purchaseWithArc(
      req.user.userId,
      dto.packageId,
      dto.signature,
      dto.senderAddress,
    );
  }

  @Post(':orderId/finalize')
  finalize(
    @Req() req: { user: AuthenticatedUser },
    @Param('orderId') orderId: string,
  ) {
    return this.service.finalizeOrder(req.user.userId, orderId);
  }

  @Get('pending')
  pending(@Req() req: { user: AuthenticatedUser }) {
    return this.service.listPendingForUser(req.user.userId);
  }

  @Post(':orderId/cancel')
  cancel(
    @Req() req: { user: AuthenticatedUser },
    @Param('orderId') orderId: string,
  ) {
    return this.service.cancelPending(req.user.userId, orderId);
  }
}
