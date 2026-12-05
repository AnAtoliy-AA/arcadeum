import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { JwtAuthGuard } from '../../auth/jwt/jwt.guard';
import type { AuthenticatedUser } from '../../auth/jwt/jwt.strategy';
import {
  MarketingConsentService,
  type MarketingPreferencesView,
} from './marketing-consent.service';

interface RequestWithUser {
  user: AuthenticatedUser;
}

export class UpdateMarketingPreferencesDto {
  @IsOptional()
  @IsBoolean()
  emailMarketing?: boolean;

  @IsOptional()
  @IsBoolean()
  pushPromotions?: boolean;
}

export class UnsubscribeDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  token!: string;
}

/** Marketing email / promotional push preferences (opt-in, default off). */
@Controller('privacy/marketing')
export class MarketingController {
  constructor(private readonly service: MarketingConsentService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  get(@Req() req: RequestWithUser): Promise<MarketingPreferencesView> {
    return this.service.get(req.user.userId);
  }

  @Put()
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  update(
    @Req() req: RequestWithUser,
    @Body() dto: UpdateMarketingPreferencesDto,
  ): Promise<MarketingPreferencesView> {
    return this.service.update(req.user.userId, dto, 'settings');
  }

  /**
   * Unauthenticated BY DESIGN: the link in a marketing email must work
   * without signing in (CAN-SPAM, GDPR "as easy to withdraw as to give").
   * The HMAC-signed token can only turn marketing email OFF.
   */
  @Post('unsubscribe')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async unsubscribe(@Body() dto: UnsubscribeDto): Promise<void> {
    await this.service.unsubscribe(dto.token, 'unsubscribe_link');
  }

  /** RFC 8058 one-click unsubscribe posted by mail clients. */
  @Post('unsubscribe/one-click')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async oneClick(@Query('token') token: string): Promise<void> {
    await this.service.unsubscribe(token, 'one_click');
  }
}
