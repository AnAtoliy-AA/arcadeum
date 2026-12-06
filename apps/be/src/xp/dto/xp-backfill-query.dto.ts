import { IsIn, IsOptional } from 'class-validator';

export class XpBackfillQueryDto {
  /** Anything but an explicit `false` is a dry run (writes nothing). */
  @IsOptional()
  @IsIn(['true', 'false'])
  dryRun?: 'true' | 'false';
}
