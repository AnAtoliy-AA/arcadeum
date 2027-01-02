import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { GuestIdClaim } from './schemas/guest-id-claim.schema';
import type { GuestSessionView } from './dto/guest-session.dto';
import { mintGuestId, signGuestId } from './guest-id.util';

@Injectable()
export class GuestSessionService {
  constructor(
    private readonly config: ConfigService,
    @InjectModel(GuestIdClaim.name)
    private readonly claims: Model<GuestIdClaim>,
  ) {}

  private secret(): string {
    return this.config.get<string>('ANONYMOUS_ID_SECRET') ?? '';
  }

  /**
   * Issues a signed guest id. A legacy id is adopted only when nobody has
   * claimed it before (so current guests keep their local data); otherwise a
   * fresh id is minted instead of trusting the claimed one.
   */
  async issue(legacyId?: string): Promise<GuestSessionView> {
    const secret = this.secret();
    if (legacyId && (await this.claim(legacyId, 'legacy'))) {
      return {
        anonymousId: legacyId,
        signature: secret ? signGuestId(legacyId, secret) : '',
        origin: 'legacy',
      };
    }
    const id = mintGuestId();
    await this.claim(id, 'new');
    return {
      anonymousId: id,
      signature: secret ? signGuestId(id, secret) : '',
      origin: 'new',
    };
  }

  private async claim(guestId: string, origin: 'new' | 'legacy') {
    try {
      await this.claims.create({ guestId, origin });
      return true;
    } catch (err) {
      if ((err as { code?: number }).code === 11000) return false;
      throw err;
    }
  }
}
