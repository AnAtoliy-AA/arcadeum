import {
  ArrayMaxSize,
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import type {
  SoloScoreSyncRecord,
  SoloScoreSyncRequest,
} from '@arcadeum/games-core/contracts';

import { SOLO_MAX_RECORDS_PER_SYNC } from '../solo-score-plausibility';

const SOLO_RESULT_VALUES = ['won', 'lost', 'draw'] as const;
type SoloResultValue = (typeof SOLO_RESULT_VALUES)[number];

export class SyncSoloScoreRecordDto implements SoloScoreSyncRecord {
  @IsString()
  @MaxLength(128)
  gameId!: string;

  @IsString()
  @MaxLength(128)
  difficulty!: string;

  @IsNumber()
  score!: number;

  @IsNumber()
  moves!: number;

  @IsNumber()
  durationMs!: number;

  @IsIn(SOLO_RESULT_VALUES)
  result!: SoloResultValue;

  @IsString()
  @MaxLength(256)
  sessionId!: string;

  @IsNumber()
  timestamp!: number;

  /**
   * The web client attaches this to every record (see SoloScoreRecord).
   * It must be declared: the global ValidationPipe uses
   * forbidNonWhitelisted, so an undeclared property rejected the whole
   * batch with HTTP 400 and no solo score or XP ever synced.
   */
  @IsOptional()
  @IsBoolean()
  usedUndo?: boolean;
}

export class SyncSoloScoresDto implements SoloScoreSyncRequest {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(SOLO_MAX_RECORDS_PER_SYNC)
  @ValidateNested({ each: true })
  @Type(() => SyncSoloScoreRecordDto)
  records!: SyncSoloScoreRecordDto[];
}
