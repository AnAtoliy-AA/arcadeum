import { Controller, Delete, Get, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { AgePolicyService } from './age-policy.service';
import type { AdminAgeStatus } from './lib/age-policy.types';

@Controller('admin/users/:id/age')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminAgePolicyController {
  constructor(private readonly policy: AgePolicyService) {}

  @Get()
  get(@Param('id') id: string): Promise<AdminAgeStatus> {
    return this.policy.getAdminStatus(id);
  }

  /** Forget the declaration (e.g. after a verified correction request). */
  @Delete()
  reset(@Param('id') id: string): Promise<AdminAgeStatus> {
    return this.policy.adminReset(id);
  }
}
