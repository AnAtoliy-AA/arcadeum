import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { IsBoolean, IsMongoId, IsOptional } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { AccountDeletionService } from './account-deletion.service';
import { ListAccountDeletionsDto } from './dto/list-account-deletions.dto';
import type {
  AdminAccountDeletionItem,
  AdminAccountDeletionList,
  ProcessDueResult,
} from './account-deletion.types';

export class AdminCreateAccountDeletionDto {
  @IsMongoId()
  userId!: string;

  /** Skip the grace period and erase right away. */
  @IsOptional()
  @IsBoolean()
  immediate?: boolean;
}

@Controller('admin/account-deletions')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminAccountDeletionController {
  constructor(private readonly service: AccountDeletionService) {}

  @Get()
  list(
    @Query() query: ListAccountDeletionsDto,
  ): Promise<AdminAccountDeletionList> {
    return this.service.adminList(query);
  }

  @Post()
  create(
    @Body() dto: AdminCreateAccountDeletionDto,
  ): Promise<AdminAccountDeletionItem> {
    return this.service.adminRequestForUser(dto.userId, dto.immediate ?? false);
  }

  @Post('process-due')
  processDue(): Promise<ProcessDueResult> {
    return this.service.processDue();
  }

  @Post(':id/process')
  process(@Param('id') id: string): Promise<AdminAccountDeletionItem> {
    return this.service.adminProcessNow(id);
  }

  @Post(':id/cancel')
  cancel(@Param('id') id: string): Promise<AdminAccountDeletionItem> {
    return this.service.adminCancel(id);
  }
}
