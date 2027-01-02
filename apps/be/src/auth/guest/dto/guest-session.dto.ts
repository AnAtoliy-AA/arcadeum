import { IsOptional, IsString, Matches } from 'class-validator';

export class GuestSessionDto {
  /** Unsigned id from before server side signing; adopted at most once. */
  @IsOptional()
  @IsString()
  @Matches(/^anon_[0-9a-f-]{4,64}$/)
  legacyAnonymousId?: string;
}

export interface GuestSessionView {
  anonymousId: string;
  /** Empty when the server has no signing secret (dev and test). */
  signature: string;
  /** `existing` means the caller must keep its own signed id. */
  origin: 'new' | 'legacy';
}
