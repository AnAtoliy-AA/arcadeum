import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { AllowBlocked } from '../auth/guards/allow-blocked.decorator';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';
import { JwtOptionalAuthGuard } from '../auth/jwt/jwt-optional.guard';
import type { AuthenticatedUser } from '../auth/jwt/jwt.strategy';
import { AgePolicyService } from './age-policy.service';
import { GuestAgeService, isGuestId } from './guest-age.service';
import { DeclareAgeDto } from './dto/declare-age.dto';
import type { AgeStatus, GuestAgeStatus } from './lib/age-policy.types';

interface RequestWithUser {
  user?: AuthenticatedUser | null;
}

/** Public policy summary so clients can render the gate correctly. */
export interface AgePolicyPublicConfig {
  mode: AgeStatus['mode'];
  minimumAge: number;
  requireAtRegistration: boolean;
}

@Controller('age')
export class AgePolicyController {
  constructor(
    private readonly policy: AgePolicyService,
    private readonly guests: GuestAgeService,
  ) {}

  /** Public by design: needed to render the sign-up form for visitors. */
  @Get('policy')
  getPolicy(): AgePolicyPublicConfig {
    const config = this.policy.getConfig();
    return {
      mode: config.mode,
      minimumAge: this.policy.getMinimumAge(),
      requireAtRegistration: config.requireAtRegistration,
    };
  }

  @AllowBlocked()
  @Get('status')
  @UseGuards(JwtAuthGuard)
  getStatus(@Req() req: RequestWithUser): Promise<AgeStatus> {
    return this.policy.getStatus(this.requireUserId(req));
  }

  /** Once-only answer to the sign-in prompt for existing accounts. */
  @AllowBlocked()
  @Post('declaration')
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  declare(
    @Req() req: RequestWithUser,
    @Body() body: DeclareAgeDto,
  ): Promise<AgeStatus> {
    return this.policy.declare(this.requireUserId(req), body);
  }

  /**
   * Guests: status and confirmation keyed by the anonymous id header
   * (`x-anonymous-id`). Unauthenticated access is intentional: guests
   * have no account.
   */
  @Get('guest')
  @UseGuards(JwtOptionalAuthGuard)
  getGuest(@Req() req: RequestWithUser): Promise<GuestAgeStatus> {
    return this.guests.getStatus(this.requireGuestId(req));
  }

  @Post('guest')
  @UseGuards(JwtOptionalAuthGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  confirmGuest(
    @Req() req: RequestWithUser,
    @Body() body: DeclareAgeDto,
  ): Promise<GuestAgeStatus> {
    return this.guests.confirm(this.requireGuestId(req), body);
  }

  private requireUserId(req: RequestWithUser): string {
    const id = req.user?.userId;
    if (!id || isGuestId(id)) throw new UnauthorizedException();
    return id;
  }

  private requireGuestId(req: RequestWithUser): string {
    const id = req.user?.userId;
    if (!id || !isGuestId(id)) throw new UnauthorizedException();
    return id;
  }
}
