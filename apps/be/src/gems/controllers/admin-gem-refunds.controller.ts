import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { IsIn, IsOptional } from 'class-validator';
import { JwtAuthGuard } from '../../auth/jwt/jwt.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/guards/roles.decorator';
import {
  GemPurchase,
  GemPurchaseDocument,
  type GemPurchaseStatus,
} from '../schemas/gem-purchase.schema';

export class ListGemRefundsDto {
  @IsOptional()
  @IsIn(['refunded', 'disputed'])
  status?: 'refunded' | 'disputed';
}

export interface AdminGemRefundItem {
  paypalOrderId: string;
  userId: string;
  status: string;
  amountUsd: number;
  gems: number;
  refundedUsdCents: number;
  gemsReversed: number;
  gemsShortfall: number;
  refundedAt: Date | null;
  disputedAt: Date | null;
}

/** Admin view of PayPal refunds and disputes that touched gem purchases. */
@Controller('admin/payments/gem-refunds')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminGemRefundsController {
  constructor(
    @InjectModel(GemPurchase.name)
    private readonly purchaseModel: Model<GemPurchaseDocument>,
  ) {}

  @Get()
  async list(
    @Query() query: ListGemRefundsDto,
  ): Promise<{ items: AdminGemRefundItem[] }> {
    // Typed explicitly: an untyped ['refunded', 'disputed'] widens to string[],
    // which the stricter mongoose 9 filter types reject.
    const status: { $eq: GemPurchaseStatus } | { $in: GemPurchaseStatus[] } =
      query.status ? { $eq: query.status } : { $in: ['refunded', 'disputed'] };
    const docs = await this.purchaseModel
      .find({ status })
      .sort({ updatedAt: -1 })
      .limit(200)
      .lean();
    return {
      items: docs.map((d) => ({
        paypalOrderId: d.paypalOrderId,
        userId: String(d.userId),
        status: d.status,
        amountUsd: d.amountUsd,
        gems: d.gems,
        refundedUsdCents: d.refundedUsdCents ?? 0,
        gemsReversed: d.gemsReversed ?? 0,
        gemsShortfall: d.gemsShortfall ?? 0,
        refundedAt: d.refundedAt ?? null,
        disputedAt: d.disputedAt ?? null,
      })),
    };
  }
}
