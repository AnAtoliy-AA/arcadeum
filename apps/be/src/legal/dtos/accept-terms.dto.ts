import { IsIn, IsOptional, Matches } from 'class-validator';
import {
  TERMS_ACCEPTANCE_SOURCES,
  type TermsAcceptanceSource,
} from '../schemas/terms-acceptance.schema';

export class AcceptTermsDto {
  /** Terms version as published on the web (YYYY-MM-DD). */
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'version must be YYYY-MM-DD' })
  version!: string;

  @IsOptional()
  @IsIn(TERMS_ACCEPTANCE_SOURCES)
  source?: TermsAcceptanceSource;
}

export type TermsAcceptanceResponse = {
  version: string | null;
  acceptedAt: string | null;
};
