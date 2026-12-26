import { IsIn, IsMongoId, IsOptional } from 'class-validator';
import {
  CHALLENGE_SOURCES,
  type ChallengeSource,
} from '../schemas/challenge.schema';

export class CreateChallengeDto {
  @IsMongoId()
  roomId!: string;

  @IsOptional()
  @IsIn(CHALLENGE_SOURCES)
  source?: ChallengeSource;
}
