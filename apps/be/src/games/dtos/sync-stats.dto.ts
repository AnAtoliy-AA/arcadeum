import {
  ArrayMaxSize,
  ArrayNotEmpty,
  IsArray,
  IsIn,
  IsNumber,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import type {
  StatsSyncRecord,
  StatsSyncRequest,
} from '@arcadeum/games-core/contracts';

const GAME_RESULT_VALUES = ['won', 'lost', 'draw'] as const;
type GameResultValue = (typeof GAME_RESULT_VALUES)[number];

export class SyncStatRecordDto implements StatsSyncRecord {
  @IsString()
  gameId!: string;

  @IsIn(GAME_RESULT_VALUES)
  result!: GameResultValue;

  @IsNumber()
  timestamp!: number;

  @IsString()
  sessionId!: string;
}

export class SyncStatsDto implements StatsSyncRequest {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(1000)
  @ValidateNested({ each: true })
  @Type(() => SyncStatRecordDto)
  records!: SyncStatRecordDto[];
}
