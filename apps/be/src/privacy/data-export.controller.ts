import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AllowBlocked } from '../auth/guards/allow-blocked.decorator';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';
import type { AuthenticatedUser } from '../auth/jwt/jwt.strategy';
import {
  DataExportService,
  type DataExportStatusView,
  type DataExportView,
} from './data-export.service';

interface RequestWithUser {
  user: AuthenticatedUser;
}

/** Personal data export (GDPR Art. 15 / 20, CCPA right to know). */
@Controller('privacy/data-export')
export class DataExportController {
  constructor(private readonly service: DataExportService) {}

  @AllowBlocked()
  @Get()
  @UseGuards(JwtAuthGuard)
  status(@Req() req: RequestWithUser): Promise<DataExportStatusView> {
    return this.service.getStatus(req.user.userId);
  }

  @AllowBlocked()
  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.ACCEPTED)
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  request(@Req() req: RequestWithUser): Promise<DataExportStatusView> {
    return this.service.request(req.user.userId);
  }

  /** Returns a short-lived download link token for a ready export. */
  @AllowBlocked()
  @Post(':id/link')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  link(
    @Req() req: RequestWithUser,
    @Param('id') id: string,
  ): Promise<DataExportView> {
    return this.service.issueDownloadToken(req.user.userId, id);
  }

  /**
   * Unauthenticated BY DESIGN: a browser or the mobile app opens this URL
   * directly, so it cannot attach a bearer token. Access is granted by a
   * 256-bit random token (stored hashed), valid only until the export's
   * expiry and rotated each time a new link is issued.
   */
  @Get('download')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async download(
    @Query('token') token: string,
    @Res() res: Response,
  ): Promise<void> {
    const file = await this.service.download(token);
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${file.filename}"`,
    );
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(file.body);
  }
}
