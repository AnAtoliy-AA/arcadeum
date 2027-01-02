import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { GuestSessionService } from './guest-session.service';
import {
  GuestSessionDto,
  type GuestSessionView,
} from './dto/guest-session.dto';

/**
 * Public on purpose: a guest has no account yet. It only hands out a signed
 * anonymous id (nothing privileged) and is throttled per client.
 */
@Controller('auth/guest')
export class GuestSessionController {
  constructor(private readonly sessions: GuestSessionService) {}

  @Post('session')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  issue(@Body() dto: GuestSessionDto): Promise<GuestSessionView> {
    return this.sessions.issue(dto.legacyAnonymousId);
  }
}
