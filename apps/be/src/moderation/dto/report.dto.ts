import { Transform, Type } from 'class-transformer';
import {
  Equals,
  IsBoolean,
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import {
  MAX_REPORT_DETAILS_LENGTH,
  REPORT_REASONS,
  REPORT_STATUSES,
  REPORT_TARGET_TYPES,
  USER_REPORT_TARGET_TYPES,
  type ReportReason,
  type ReportStatus,
  type ReportTargetType,
} from '../moderation.constants';

const trim = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

/** In-app report submitted by a signed-in user. */
export class CreateReportDto {
  @IsIn(USER_REPORT_TARGET_TYPES)
  targetType!: Exclude<ReportTargetType, 'illegal_content_notice'>;

  /** User id, message id, room id depending on targetType. */
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  @Matches(/^[A-Za-z0-9_-]+$/)
  targetId!: string;

  /** Required for room_message (the room that holds the message). */
  @IsOptional()
  @IsString()
  @MaxLength(64)
  @Matches(/^[A-Za-z0-9_-]+$/)
  roomId?: string;

  @IsIn(REPORT_REASONS)
  reason!: ReportReason;

  @IsOptional()
  @IsString()
  @Transform(trim)
  @MaxLength(MAX_REPORT_DETAILS_LENGTH)
  details?: string;
}

/** Public DSA Art. 16 notice: no account required. */
export class IllegalContentNoticeDto {
  @IsString()
  @Transform(trim)
  @MinLength(3)
  @MaxLength(2048)
  location!: string;

  @IsIn(REPORT_REASONS)
  reason!: ReportReason;

  @IsString()
  @Transform(trim)
  @MinLength(20)
  @MaxLength(MAX_REPORT_DETAILS_LENGTH * 4)
  explanation!: string;

  /** Optional only for child-safety notices (DSA Art. 16(2)(c)). */
  @IsOptional()
  @IsString()
  @Transform(trim)
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsEmail()
  @Transform(trim)
  @MaxLength(254)
  email?: string;

  @IsBoolean()
  @Equals(true)
  goodFaith!: boolean;

  @IsOptional()
  @IsBoolean()
  isAuthority?: boolean;

  @IsOptional()
  @IsIn(['en', 'ru', 'es', 'fr', 'by'])
  locale?: string;
}

export class ListReportsDto {
  @IsOptional()
  @IsIn(REPORT_STATUSES)
  status?: ReportStatus;

  @IsOptional()
  @IsIn(REPORT_TARGET_TYPES)
  targetType?: ReportTargetType;

  @IsOptional()
  @IsIn(REPORT_REASONS)
  reason?: ReportReason;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  @Matches(/^[A-Za-z0-9_-]+$/)
  targetUserId?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(1000)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}
