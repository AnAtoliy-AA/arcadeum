import {
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';
import { CheckoutConsentDto } from '../../payments/receipts/consent/checkout-consent.dto';
import {
  CONSENT_SUBJECTS,
  type ConsentSubject,
} from '../../payments/receipts/schemas/checkout-consent.schema';

/**
 * Starts an ARC checkout. Carries the withdrawal-waiver and virtual-currency
 * consents plus what is being bought, so the consent is stored BEFORE the
 * buyer sends an irreversible on-chain payment.
 */
export class CreateSolanaPayDto extends CheckoutConsentDto {
  @IsNumber()
  @IsPositive()
  amount!: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  tokenAddress!: string;

  @IsIn(CONSENT_SUBJECTS)
  purpose!: ConsentSubject;

  /** Gem package id or shop item id. */
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  subjectId!: string;
}
