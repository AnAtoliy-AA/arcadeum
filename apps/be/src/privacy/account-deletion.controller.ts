import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AllowBlocked } from '../auth/guards/allow-blocked.decorator';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';
import type { AuthenticatedUser } from '../auth/jwt/jwt.strategy';
import { AccountDeletionService } from './account-deletion.service';
import { RequestAccountDeletionDto } from './dto/request-account-deletion.dto';
import type { AccountDeletionStatusView } from './account-deletion.types';

interface RequestWithUser {
  user: AuthenticatedUser;
}

/** Self-service account deletion (GDPR Art. 17, CCPA, App Store 5.1.1(v)). */
@Controller('privacy/account-deletion')
@UseGuards(JwtAuthGuard)
@AllowBlocked()
export class AccountDeletionController {
  constructor(private readonly service: AccountDeletionService) {}

  @Get()
  status(@Req() req: RequestWithUser): Promise<AccountDeletionStatusView> {
    return this.service.getStatus(req.user.userId);
  }

  @Post()
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  request(
    @Req() req: RequestWithUser,
    @Body() dto: RequestAccountDeletionDto,
  ): Promise<AccountDeletionStatusView> {
    return this.service.request(req.user.userId, dto);
  }

  @Delete()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  cancel(@Req() req: RequestWithUser): Promise<AccountDeletionStatusView> {
    return this.service.cancel(req.user.userId);
  }
}
