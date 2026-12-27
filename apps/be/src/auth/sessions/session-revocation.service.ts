import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { RefreshToken } from '../schemas/refresh-token.schema';
import { socketRegistry } from '../../common/adapters/socket-registry';
import { AccountStatusService } from './account-status.service';

/**
 * Ends every open session of an account the moment it is banned, suspended,
 * age-locked or removed: refresh tokens are revoked, the status cache flips
 * so access tokens stop working on the next request, and live sockets are
 * closed. Failures are logged, never thrown: a ban must always succeed.
 */
@Injectable()
export class SessionRevocationService {
  private readonly logger = new Logger(SessionRevocationService.name);

  constructor(
    private readonly status: AccountStatusService,
    @InjectModel(RefreshToken.name)
    private readonly refreshTokens: Model<RefreshToken>,
  ) {}

  async onAccountBlocked(userId: string): Promise<void> {
    this.status.markBlocked(userId);
    if (Types.ObjectId.isValid(userId)) {
      try {
        await this.refreshTokens
          .updateMany(
            { userId: new Types.ObjectId(userId), revoked: false },
            { $set: { revoked: true } },
          )
          .exec();
      } catch (err) {
        this.logger.error(
          `Refresh revoke failed for ${userId}: ${String(err)}`,
        );
      }
    }
    try {
      const closed = await socketRegistry.disconnectUser(userId, this.logger);
      if (closed > 0) {
        this.logger.log(`Closed ${closed} socket(s) of blocked user ${userId}`);
      }
    } catch (err) {
      this.logger.error(`Socket sweep failed for ${userId}: ${String(err)}`);
    }
  }

  /** Call after an unban so the user is let back in without waiting. */
  onAccountUnblocked(userId: string): void {
    this.status.invalidate(userId);
  }
}
