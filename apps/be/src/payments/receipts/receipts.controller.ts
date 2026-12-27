import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/jwt/jwt.guard';
import type { AuthenticatedUser } from '../../auth/jwt/jwt.strategy';
import { ReceiptsService } from './receipts.service';
import type { ReceiptPage, ReceiptView } from './receipt.types';
import { ReceiptHistoryQueryDto, ReceiptNumberParamDto } from './receipts.dto';

/**
 * Receipts are readable by their buyer only. Every route is behind
 * `JwtAuthGuard` and filters by the session user, so another user's receipt
 * is indistinguishable from a missing one (404).
 */
@Controller('payments/receipts')
@UseGuards(JwtAuthGuard)
export class ReceiptsController {
  constructor(private readonly receipts: ReceiptsService) {}

  /** The signed-in buyer's own receipts, newest first. */
  @Get()
  list(@Req() req: { user: AuthenticatedUser }): Promise<ReceiptView[]> {
    return this.receipts.listForUser(req.user.userId);
  }

  /** Paginated purchase history for the account page. */
  @Get('history')
  history(
    @Req() req: { user: AuthenticatedUser },
    @Query() query: ReceiptHistoryQueryDto,
  ): Promise<ReceiptPage> {
    return this.receipts.listPageForUser(
      req.user.userId,
      query.page,
      query.pageSize,
    );
  }

  @Get(':receiptNumber')
  async detail(
    @Req() req: { user: AuthenticatedUser },
    @Param() params: ReceiptNumberParamDto,
  ): Promise<ReceiptView> {
    const receipt = await this.receipts.findForUser(
      req.user.userId,
      params.receiptNumber,
    );
    if (!receipt) throw new NotFoundException('Receipt not found');
    return receipt;
  }
}
