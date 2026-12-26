import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { AllowBlocked } from '../../auth/guards/allow-blocked.decorator';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../../auth/jwt/jwt.guard';
import type { AuthenticatedUser } from '../../auth/jwt/jwt.strategy';
import { OriginGuard } from '../../support/lib/origin.guard';
import { CreateReportDto, IllegalContentNoticeDto } from '../dto/report.dto';
import { AppealDto } from '../dto/moderation-action.dto';
import { ReportsService } from '../services/reports.service';
import { SanctionsService } from '../services/sanctions.service';
import type {
  CreateReportResult,
  DecisionView,
  MyReportView,
  NoticeReceipt,
  NoticeStatusView,
} from '../moderation.types';

interface RequestWithUser {
  user?: AuthenticatedUser;
}

function requireUserId(req: RequestWithUser): string {
  const id = req.user?.userId;
  if (!id) throw new UnauthorizedException();
  return id;
}

@Controller('moderation')
export class ModerationController {
  constructor(
    private readonly reports: ReportsService,
    private readonly sanctions: SanctionsService,
  ) {}

  @Post('reports')
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  createReport(
    @Req() req: RequestWithUser,
    @Body() dto: CreateReportDto,
  ): Promise<CreateReportResult> {
    return this.reports.createReport(requireUserId(req), dto);
  }

  @Get('reports/mine')
  @UseGuards(JwtAuthGuard)
  listMine(@Req() req: RequestWithUser): Promise<MyReportView[]> {
    return this.reports.listMine(requireUserId(req));
  }

  @AllowBlocked()
  @Get('decisions')
  @UseGuards(JwtAuthGuard)
  listDecisions(@Req() req: RequestWithUser): Promise<DecisionView[]> {
    return this.sanctions.listForUser(requireUserId(req));
  }

  @AllowBlocked()
  @Post('decisions/:id/appeal')
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  appeal(
    @Req() req: RequestWithUser,
    @Param('id') id: string,
    @Body() dto: AppealDto,
  ): Promise<DecisionView> {
    return this.sanctions.submitAppeal(requireUserId(req), id, dto.text);
  }

  /**
   * Public DSA Art. 16 notice-and-action endpoint. Unauthenticated by design:
   * anyone (including people without an account and authorities) must be
   * able to flag illegal content. Abuse is limited by the strict per-IP
   * throttle and the origin check.
   */
  @Post('notices')
  @UseGuards(OriginGuard)
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ strict: { limit: 10, ttl: 60 * 60 * 1000 } })
  submitNotice(@Body() dto: IllegalContentNoticeDto): Promise<NoticeReceipt> {
    return this.reports.submitNotice(dto);
  }

  /** Public, unauthenticated by design: the unguessable reference is the key. */
  @Get('notices/:reference')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  noticeStatus(
    @Param('reference') reference: string,
  ): Promise<NoticeStatusView> {
    if (!/^N-[A-Z0-9]{8}$/.test(reference)) {
      throw new NotFoundException({ code: 'NOTICE_NOT_FOUND' });
    }
    return this.reports.getNoticeStatus(reference);
  }
}
