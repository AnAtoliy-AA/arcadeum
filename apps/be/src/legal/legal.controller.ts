import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';
import type { AuthenticatedUser } from '../auth/jwt/jwt.strategy';
import { LegalService } from './legal.service';
import {
  AcceptTermsDto,
  type TermsAcceptanceResponse,
} from './dtos/accept-terms.dto';

function requireUser(req: Request): AuthenticatedUser {
  const user = req.user as AuthenticatedUser | undefined;
  if (!user) throw new UnauthorizedException();
  return user;
}

@Controller('legal')
export class LegalController {
  constructor(private readonly legal: LegalService) {}

  /** Latest Terms version accepted by the signed-in user. */
  @Get('terms-acceptance')
  @UseGuards(JwtAuthGuard)
  getTermsAcceptance(@Req() req: Request): Promise<TermsAcceptanceResponse> {
    return this.legal.getTermsAcceptance(requireUser(req).userId);
  }

  /** Records that the signed-in user accepted a Terms version. */
  @Post('terms-acceptance')
  @UseGuards(JwtAuthGuard)
  @HttpCode(200)
  acceptTerms(
    @Req() req: Request,
    @Body() dto: AcceptTermsDto,
  ): Promise<TermsAcceptanceResponse> {
    return this.legal.acceptTerms(requireUser(req).userId, dto);
  }
}
