import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';
import {
  ACCOUNT_DELETION_STATUSES,
  type AccountDeletionStatus,
} from '../schemas/account-deletion-request.schema';

export class ListAccountDeletionsDto {
  @IsOptional()
  @IsIn(ACCOUNT_DELETION_STATUSES)
  status?: AccountDeletionStatus;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}
