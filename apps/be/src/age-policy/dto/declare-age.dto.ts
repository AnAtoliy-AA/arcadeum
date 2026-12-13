import { IsInt, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';

/** Year and month of birth. Plausibility (not in the future) is checked
 * in AgePolicyService so the current date is not baked into validators. */
export class DeclareAgeDto {
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  birthYear!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  birthMonth!: number;
}
