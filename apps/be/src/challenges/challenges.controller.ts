import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';
import { JwtOptionalAuthGuard } from '../auth/jwt/jwt-optional.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import type { AuthenticatedUser } from '../auth/jwt/jwt.strategy';
import { ConfigService } from '@nestjs/config';
import { extractClientIp } from '../common/utils/client-ip.util';
import { hashIp } from './challenge-reward-rules';
import { ChallengesService } from './challenges.service';
import { CreateChallengeDto } from './dto/create-challenge.dto';

type MaybeAnonUser = (AuthenticatedUser & { anonymous?: boolean }) | null;

@Controller('challenges')
export class ChallengesController {
  constructor(
    private readonly challenges: ChallengesService,
    private readonly config: ConfigService,
  ) {}

  private ipHash(req: Request): string {
    const ip = extractClientIp(req, {
      trustCloudflare: this.config.get('TRUST_CF_CONNECTING_IP') === 'true',
    });
    return hashIp(ip);
  }

  /** Guests may invite too (room membership is verified server-side). */
  @Post()
  @UseGuards(JwtOptionalAuthGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async create(@Req() req: Request, @Body() dto: CreateChallengeDto) {
    const user = req.user as MaybeAnonUser | undefined;
    if (!user) throw new UnauthorizedException();
    return this.challenges.create(
      { userId: user.userId, anonymous: user.anonymous === true },
      dto.roomId,
      dto.source,
      this.ipHash(req),
    );
  }

  @Get('admin/stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  stats(@Query('days') days?: string) {
    const parsed = Number.parseInt(days ?? '30', 10);
    const windowDays = Number.isFinite(parsed)
      ? Math.min(Math.max(parsed, 1), 365)
      : 30;
    return this.challenges.stats(windowDays);
  }

  @Get('admin/flagged')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  flagged(@Query('limit') limit?: string) {
    const parsed = Number.parseInt(limit ?? '50', 10);
    return this.challenges.flagged(Number.isFinite(parsed) ? parsed : 50);
  }

  @Get(':token')
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  getPublic(@Param('token') token: string) {
    return this.challenges.getPublic(token);
  }

  @Post(':token/accept')
  @UseGuards(JwtOptionalAuthGuard)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  accept(@Req() req: Request, @Param('token') token: string) {
    const user = req.user as MaybeAnonUser | undefined;
    return this.challenges.accept(
      token,
      user?.userId ?? null,
      this.ipHash(req),
    );
  }
}
