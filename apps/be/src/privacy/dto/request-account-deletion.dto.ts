import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class RequestAccountDeletionDto {
  /** The user must type their username to confirm. */
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  confirmation!: string;

  /**
   * Current password. Required unless the user signed in within the
   * re-authentication window (passwordless accounts: OAuth / magic link).
   */
  @IsOptional()
  @IsString()
  @MaxLength(256)
  password?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}
