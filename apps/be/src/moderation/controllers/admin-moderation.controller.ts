import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/jwt/jwt.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/guards/roles.decorator';
import type { AuthenticatedUser } from '../../auth/jwt/jwt.strategy';
import { ListReportsDto } from '../dto/report.dto';
import {
  AddNoteDto,
  ModerationActionDto,
  ResolveAppealDto,
  UpdateModerationSettingsDto,
} from '../dto/moderation-action.dto';
import { ModerationAdminService } from '../services/moderation-admin.service';
import { ModerationAuditService } from '../services/moderation-audit.service';
import {
  ModerationSettingsService,
  type EffectiveModerationSettings,
} from '../services/moderation-settings.service';
import { SanctionsService } from '../services/sanctions.service';
import { APPEAL_STATUSES } from '../moderation.constants';
import type {
  AdminDecisionView,
  AdminReportView,
  AdminReportsPage,
  AuditEntryView,
  DecisionView,
} from '../moderation.types';

interface RequestWithUser {
  user?: AuthenticatedUser;
}

const actor = (req: RequestWithUser): string => req.user?.userId ?? '';
const SAFE_ID = /^[A-Za-z0-9_-]{1,64}$/;
const safeId = (v: unknown): string | undefined =>
  typeof v === 'string' && SAFE_ID.test(v) ? v : undefined;

@Controller('admin/moderation')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminModerationController {
  constructor(
    private readonly admin: ModerationAdminService,
    private readonly sanctions: SanctionsService,
    private readonly audit: ModerationAuditService,
    private readonly settings: ModerationSettingsService,
  ) {}

  @Get('reports')
  list(@Query() query: ListReportsDto): Promise<AdminReportsPage> {
    return this.admin.list(query);
  }

  @Get('reports/:id')
  get(@Param('id') id: string): Promise<AdminReportView> {
    return this.admin.get(id);
  }

  @Post('reports/:id/action')
  act(
    @Param('id') id: string,
    @Body() dto: ModerationActionDto,
    @Req() req: RequestWithUser,
  ): Promise<AdminReportView> {
    return this.admin.act(id, actor(req), dto);
  }

  @Post('reports/:id/notes')
  addNote(
    @Param('id') id: string,
    @Body() dto: AddNoteDto,
    @Req() req: RequestWithUser,
  ): Promise<AdminReportView> {
    return this.admin.addNote(id, actor(req), dto.text);
  }

  @Get('decisions')
  decisions(
    @Query('appealStatus') appealStatus?: string,
    @Query('userId') userId?: string,
  ): Promise<AdminDecisionView[]> {
    const status = (APPEAL_STATUSES as readonly string[]).includes(
      appealStatus ?? '',
    )
      ? appealStatus
      : undefined;
    return this.admin.listDecisions({
      appealStatus: status,
      userId: safeId(userId),
    });
  }

  @Post('decisions/:id/appeal-resolution')
  resolveAppeal(
    @Param('id') id: string,
    @Body() dto: ResolveAppealDto,
    @Req() req: RequestWithUser,
  ): Promise<DecisionView> {
    return this.sanctions.resolveAppeal(id, actor(req), dto.outcome, dto.note);
  }

  @Post('decisions/:id/lift')
  async lift(
    @Param('id') id: string,
    @Req() req: RequestWithUser,
  ): Promise<{ ok: true }> {
    await this.sanctions.lift(id, actor(req));
    return { ok: true };
  }

  @Get('audit')
  auditLog(
    @Query('reportId') reportId?: string,
    @Query('targetUserId') targetUserId?: string,
  ): Promise<AuditEntryView[]> {
    return this.audit.list({
      reportId: safeId(reportId),
      targetUserId: safeId(targetUserId),
    });
  }

  @Get('settings')
  getSettings(): Promise<EffectiveModerationSettings> {
    return this.settings.get();
  }

  @Put('settings')
  async updateSettings(
    @Body() dto: UpdateModerationSettingsDto,
    @Req() req: RequestWithUser,
  ): Promise<EffectiveModerationSettings> {
    const result = await this.settings.update(dto, actor(req));
    await this.audit.record({
      actorId: actor(req),
      action: 'settings.update',
      details: {
        chatFilterMode: dto.chatFilterMode,
        blockedWordsCount: dto.blockedWords?.length,
        allowedWordsCount: dto.allowedWords?.length,
        maxReportsPerDay: dto.maxReportsPerDay,
      },
    });
    return result;
  }
}
