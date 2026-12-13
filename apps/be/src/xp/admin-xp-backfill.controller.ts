import { Controller, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { BackfillXpService } from './backfill-xp.service';
import { XpBackfillQueryDto } from './dto/xp-backfill-query.dto';

@Controller('admin/xp-backfill')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminXpBackfillController {
  constructor(private readonly backfill: BackfillXpService) {}

  /** Dry run by default; the real run needs `?dryRun=false`. */
  @Post()
  async run(@Query() query: XpBackfillQueryDto) {
    return this.backfill.backfill(query.dryRun !== 'false');
  }
}
