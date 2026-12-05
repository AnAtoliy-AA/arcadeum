import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import {
  CHAT_FILTER_MODES,
  DECISION_GROUNDS,
  MAX_APPEAL_LENGTH,
  MAX_NOTE_LENGTH,
  MAX_STATEMENT_LENGTH,
  MODERATION_ACTIONS,
  MODERATION_DEFAULTS,
  type ChatFilterMode,
  type DecisionGround,
  type ModerationAction,
} from '../moderation.constants';

const trim = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

export class ModerationActionDto {
  @IsIn(MODERATION_ACTIONS)
  action!: ModerationAction;

  /** Duration for mute (required) or ban (optional, permanent when omitted). */
  @ValidateIf(
    (o: ModerationActionDto) =>
      o.action === 'mute' || o.durationHours !== undefined,
  )
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MODERATION_DEFAULTS.maxBanHours)
  durationHours?: number;

  /** Statement of reasons shown to the affected user (DSA Art. 17). */
  @ValidateIf((o: ModerationActionDto) => o.action !== 'dismiss')
  @IsString()
  @Transform(trim)
  @IsNotEmpty()
  @MaxLength(MAX_STATEMENT_LENGTH)
  statement?: string;

  @ValidateIf((o: ModerationActionDto) => o.action !== 'dismiss')
  @IsIn(DECISION_GROUNDS)
  ground?: DecisionGround;

  @IsOptional()
  @IsString()
  @Transform(trim)
  @MaxLength(300)
  groundReference?: string;

  /**
   * Responsible user when the report has none yet (e.g. a public notice
   * pointing at a profile). Ignored when the report already names one.
   */
  @IsOptional()
  @IsString()
  @Matches(/^[a-f0-9]{24}$/)
  targetUserId?: string;

  /** Internal note stored on the report (not shown to users). */
  @IsOptional()
  @IsString()
  @Transform(trim)
  @MaxLength(MAX_NOTE_LENGTH)
  note?: string;
}

export class AddNoteDto {
  @IsString()
  @Transform(trim)
  @IsNotEmpty()
  @MaxLength(MAX_NOTE_LENGTH)
  text!: string;
}

export class AppealDto {
  @IsString()
  @Transform(trim)
  @IsNotEmpty()
  @MaxLength(MAX_APPEAL_LENGTH)
  text!: string;
}

export class ResolveAppealDto {
  @IsIn(['upheld', 'reversed'])
  outcome!: 'upheld' | 'reversed';

  @IsString()
  @Transform(trim)
  @IsNotEmpty()
  @MaxLength(MAX_STATEMENT_LENGTH)
  note!: string;
}

export class UpdateModerationSettingsDto {
  @IsOptional()
  @IsIn([...CHAT_FILTER_MODES, null])
  chatFilterMode?: ChatFilterMode | null;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(2000)
  @IsString({ each: true })
  @MaxLength(64, { each: true })
  blockedWords?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(2000)
  @IsString({ each: true })
  @MaxLength(64, { each: true })
  allowedWords?: string[];

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(1000)
  maxReportsPerDay?: number | null;
}
