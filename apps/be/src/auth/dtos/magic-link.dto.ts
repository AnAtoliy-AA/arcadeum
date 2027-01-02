import { Type } from 'class-transformer';
import {
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class RequestMagicLinkDto {
  @IsEmail()
  email!: string;
}

export class VerifyMagicLinkDto {
  @IsString()
  @MaxLength(200)
  token!: string;

  /**
   * Age declaration, required only when the link creates a new account
   * (same neutral gate as registration, enforced by AgePolicyService).
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  birthYear?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  birthMonth?: number;
}
