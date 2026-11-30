import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/jwt/jwt.guard';
import type { AuthenticatedUser } from '../../auth/jwt/jwt.strategy';
import { ReceiptsService } from './receipts.service';
import type { ReceiptView } from './receipt.types';

@Controller('payments/receipts')
@UseGuards(JwtAuthGuard)
export class ReceiptsController {
  constructor(private readonly receipts: ReceiptsService) {}

  /** The signed-in buyer's own receipts, newest first. */
  @Get()
  list(@Req() req: { user: AuthenticatedUser }): Promise<ReceiptView[]> {
    return this.receipts.listForUser(req.user.userId);
  }
}
