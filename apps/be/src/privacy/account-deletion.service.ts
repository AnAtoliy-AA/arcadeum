import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { QueryFilter, Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from '../auth/schemas/user.schema';
import {
  RefreshToken,
  RefreshTokenDocument,
} from '../auth/schemas/refresh-token.schema';
import { EconomySettingsService } from '../economy/economy-settings.service';
import { MailerService } from '../support/lib/mailer.service';
import {
  AccountDeletionRequest,
  AccountDeletionRequestDocument,
  AccountDeletionSource,
} from './schemas/account-deletion-request.schema';
import { AccountErasureService } from './erasure/account-erasure.service';
import type { RequestAccountDeletionDto } from './dto/request-account-deletion.dto';
import type { ListAccountDeletionsDto } from './dto/list-account-deletions.dto';
import type {
  AccountDeletionStatusView,
  AdminAccountDeletionItem,
  AdminAccountDeletionList,
  ProcessDueResult,
} from './account-deletion.types';

const DAY_MS = 24 * 60 * 60 * 1000;
const STUCK_PROCESSING_MS = 60 * 60 * 1000;
const BATCH_SIZE = 20;

type DeletionLean = AccountDeletionRequest & {
  _id: Types.ObjectId;
};

@Injectable()
export class AccountDeletionService {
  private readonly logger = new Logger(AccountDeletionService.name);

  constructor(
    @InjectModel(AccountDeletionRequest.name)
    private readonly requestModel: Model<AccountDeletionRequestDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(RefreshToken.name)
    private readonly refreshModel: Model<RefreshTokenDocument>,
    private readonly economy: EconomySettingsService,
    private readonly erasure: AccountErasureService,
    private readonly mailer: MailerService,
  ) {}

  async getGraceDays(): Promise<number> {
    const days = await this.economy.getNumber('account_deletion_grace_days');
    return Number.isFinite(days) && days > 0 ? Math.floor(days) : 0;
  }

  async getStatus(userId: string): Promise<AccountDeletionStatusView> {
    const [pending, graceDays] = await Promise.all([
      this.findPending(userId),
      this.getGraceDays(),
    ]);
    return {
      status: pending ? 'pending' : 'none',
      requestedAt: pending?.requestedAt.toISOString() ?? null,
      scheduledFor: pending?.scheduledFor.toISOString() ?? null,
      graceDays,
    };
  }

  async request(
    userId: string,
    dto: RequestAccountDeletionDto,
  ): Promise<AccountDeletionStatusView> {
    const user = await this.loadActiveUser(userId);

    if (
      dto.confirmation.trim().toLowerCase() !==
      user.username.trim().toLowerCase()
    ) {
      throw new BadRequestException({ code: 'CONFIRMATION_MISMATCH' });
    }
    await this.assertReauthenticated(user, dto.password);

    if (await this.findPending(userId)) {
      throw new ConflictException({ code: 'DELETION_ALREADY_PENDING' });
    }

    const graceDays = await this.getGraceDays();
    const now = new Date();
    const created = await this.createRequest(
      user._id,
      'user',
      new Date(now.getTime() + graceDays * DAY_MS),
      dto.reason?.trim() || null,
    );

    if (graceDays === 0) {
      await this.execute(created._id);
      return {
        status: 'none',
        requestedAt: null,
        scheduledFor: null,
        graceDays,
      };
    }

    void this.notify(
      user.email,
      'Your account deletion request',
      `We received a request to delete your account (@${user.username}).\n\n` +
        `It will be permanently deleted on ${created.scheduledFor.toUTCString()}.\n` +
        'You can cancel at any time before then in Settings > Your privacy.\n\n' +
        'If you did not request this, sign in and cancel it, then change your password.',
    );
    return this.getStatus(userId);
  }

  async cancel(userId: string): Promise<AccountDeletionStatusView> {
    const res = await this.requestModel.updateOne(
      { userId: new Types.ObjectId(userId), status: 'pending' },
      { $set: { status: 'cancelled', cancelledAt: new Date() } },
    );
    if (res.modifiedCount === 0) {
      throw new NotFoundException({ code: 'NO_PENDING_DELETION' });
    }
    return this.getStatus(userId);
  }

  /** Runs every request whose grace period ended, plus failed retries. */
  async processDue(now: Date = new Date()): Promise<ProcessDueResult> {
    const due = await this.requestModel
      .find({
        $or: [
          { status: 'pending', scheduledFor: { $lte: now } },
          { status: 'failed' },
          {
            status: 'processing',
            updatedAt: { $lt: new Date(now.getTime() - STUCK_PROCESSING_MS) },
          },
        ],
      })
      .sort({ scheduledFor: 1 })
      .limit(BATCH_SIZE)
      .select('_id')
      .lean<Array<{ _id: Types.ObjectId }>>();

    let processed = 0;
    let failed = 0;
    for (const { _id } of due) {
      const ok = await this.execute(_id);
      if (ok) processed++;
      else failed++;
    }
    return { processed, failed };
  }

  // ── Admin ──────────────────────────────────────────────────────────────

  async adminList(
    query: ListAccountDeletionsDto,
  ): Promise<AdminAccountDeletionList> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 25;
    // `$eq` keeps the (already enum-validated) value from ever being read
    // as a query operator.
    const filter: QueryFilter<AccountDeletionRequestDocument> = query.status
      ? { status: { $eq: query.status } }
      : {};
    const [rows, total] = await Promise.all([
      this.requestModel
        .find(filter)
        .sort({ requestedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean<DeletionLean[]>(),
      this.requestModel.countDocuments(filter),
    ]);
    const users = await this.userModel
      .find({ _id: { $in: rows.map((r) => r.userId) } })
      .select('username')
      .lean<Array<{ _id: Types.ObjectId; username: string }>>();
    const names = new Map(users.map((u) => [u._id.toHexString(), u.username]));
    return {
      items: rows.map((row) =>
        this.toAdminItem(row, names.get(row.userId.toHexString()) ?? null),
      ),
      total,
      page,
      limit,
    };
  }

  /** Admin-initiated erasure (e.g. a request received by email). */
  /**
   * Schedules deletion of an inactive account (retention policy). Uses the
   * normal grace period and emails the user, who can cancel by signing in.
   * Returns false when a request is already pending.
   */
  async scheduleForRetention(userId: string): Promise<boolean> {
    if (await this.findPending(userId)) return false;
    const user = await this.loadActiveUser(userId);
    const graceDays = Math.max(await this.getGraceDays(), 1);
    const created = await this.createRequest(
      user._id,
      'retention',
      new Date(Date.now() + graceDays * DAY_MS),
      null,
    );
    void this.notify(
      user.email,
      'Your inactive account will be deleted',
      `Your account (@${user.username}) has been inactive for a long time.\n\n` +
        `Under our data retention policy it will be deleted on ${created.scheduledFor.toUTCString()}.\n` +
        'To keep it, sign in and cancel the deletion in Settings > Your privacy.',
    );
    return true;
  }

  async adminRequestForUser(
    userId: string,
    immediate: boolean,
  ): Promise<AdminAccountDeletionItem> {
    const user = await this.loadActiveUser(userId);
    if (user.role === 'admin') {
      throw new ForbiddenException({ code: 'ADMIN_ACCOUNT_PROTECTED' });
    }
    let request = await this.findPending(userId);
    if (!request) {
      const graceDays = immediate ? 0 : await this.getGraceDays();
      request = await this.createRequest(
        user._id,
        'admin',
        new Date(Date.now() + graceDays * DAY_MS),
        null,
      );
    }
    if (immediate) await this.execute(request._id);
    return this.adminGet(String(request._id));
  }

  async adminProcessNow(requestId: string): Promise<AdminAccountDeletionItem> {
    const row = await this.getRequestOrThrow(requestId);
    if (row.status === 'cancelled' || row.status === 'completed') {
      throw new ConflictException({ code: 'DELETION_NOT_OPEN' });
    }
    await this.execute(row._id);
    return this.adminGet(requestId);
  }

  async adminCancel(requestId: string): Promise<AdminAccountDeletionItem> {
    const row = await this.getRequestOrThrow(requestId);
    if (row.status !== 'pending') {
      throw new ConflictException({ code: 'DELETION_NOT_PENDING' });
    }
    await this.requestModel.updateOne(
      { _id: row._id, status: 'pending' },
      { $set: { status: 'cancelled', cancelledAt: new Date() } },
    );
    return this.adminGet(requestId);
  }

  // ── Internals ──────────────────────────────────────────────────────────

  /**
   * Claims the request (so two workers never erase concurrently), erases the
   * account and records the outcome. Returns false on failure; the request
   * is then marked `failed` and retried by the next cron run.
   */
  private async execute(requestId: Types.ObjectId): Promise<boolean> {
    const claimed = await this.requestModel.findOneAndUpdate(
      { _id: requestId, status: { $in: ['pending', 'failed', 'processing'] } },
      { $set: { status: 'processing' } },
      { returnDocument: 'after' },
    );
    if (!claimed) return false;

    const userId = claimed.userId.toHexString();
    const user = await this.userModel
      .findById(claimed.userId)
      .select('email username')
      .lean<{ email: string; username: string } | null>();

    try {
      const summary = await this.erasure.eraseUser(userId);
      await this.requestModel.updateOne(
        { _id: requestId },
        {
          $set: {
            status: 'completed',
            completedAt: new Date(),
            lastError: null,
            summary,
            reason: null,
          },
        },
      );
      if (user?.email) {
        void this.notify(
          user.email,
          'Your account has been deleted',
          'Your account and the personal data linked to it have been deleted. ' +
            'Records we must keep by law (such as payment records) are retained ' +
            'without your name or contact details for the legally required period.',
        );
      }
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.name : 'UnknownError';
      this.logger.error(
        `Account erasure failed for request ${String(requestId)}`,
      );
      await this.requestModel.updateOne(
        { _id: requestId },
        { $set: { status: 'failed', lastError: message } },
      );
      return false;
    }
  }

  private async assertReauthenticated(
    user: UserDocument,
    password: string | undefined,
  ): Promise<void> {
    if (password) {
      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) throw new ForbiddenException({ code: 'INVALID_PASSWORD' });
      return;
    }
    // Passwordless accounts (OAuth, magic link): accept a fresh sign-in.
    // A brand-new refresh-token chain ('root') is only created by a real
    // login, never by token rotation, so a stolen session cannot fake it.
    const minutes = await this.economy.getNumber(
      'account_deletion_reauth_window_minutes',
    );
    const since = new Date(Date.now() - Math.max(1, minutes) * 60 * 1000);
    const recentLogin = await this.refreshModel.exists({
      userId: user._id,
      rotationParentId: 'root',
      revoked: false,
      createdAt: { $gte: since },
    });
    if (!recentLogin) {
      throw new ForbiddenException({ code: 'REAUTH_REQUIRED' });
    }
  }

  private async loadActiveUser(userId: string): Promise<UserDocument> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException({ code: 'INVALID_USER_ID' });
    }
    const user = await this.userModel.findById(userId);
    if (!user || user.deletedAt) {
      throw new NotFoundException({ code: 'USER_NOT_FOUND' });
    }
    return user;
  }

  private findPending(userId: string) {
    return this.requestModel.findOne({
      userId: new Types.ObjectId(userId),
      status: 'pending',
    });
  }

  private createRequest(
    userId: Types.ObjectId,
    source: AccountDeletionSource,
    scheduledFor: Date,
    reason: string | null,
  ) {
    return this.requestModel.create({
      userId,
      source,
      status: 'pending',
      requestedAt: new Date(),
      scheduledFor,
      reason,
    });
  }

  private async getRequestOrThrow(requestId: string): Promise<DeletionLean> {
    if (!Types.ObjectId.isValid(requestId)) {
      throw new BadRequestException({ code: 'INVALID_REQUEST_ID' });
    }
    const row = await this.requestModel
      .findById(requestId)
      .lean<DeletionLean | null>();
    if (!row) throw new NotFoundException({ code: 'DELETION_NOT_FOUND' });
    return row;
  }

  private async adminGet(requestId: string): Promise<AdminAccountDeletionItem> {
    const row = await this.getRequestOrThrow(requestId);
    const user = await this.userModel
      .findById(row.userId)
      .select('username')
      .lean<{ username: string } | null>();
    return this.toAdminItem(row, user?.username ?? null);
  }

  private toAdminItem(
    row: DeletionLean,
    username: string | null,
  ): AdminAccountDeletionItem {
    return {
      id: row._id.toHexString(),
      userId: row.userId.toHexString(),
      username,
      status: row.status,
      source: row.source,
      requestedAt: row.requestedAt.toISOString(),
      scheduledFor: row.scheduledFor.toISOString(),
      completedAt: row.completedAt?.toISOString() ?? null,
      cancelledAt: row.cancelledAt?.toISOString() ?? null,
      lastError: row.lastError ?? null,
      summary: row.summary ?? null,
    };
  }

  private async notify(to: string, subject: string, text: string) {
    try {
      await this.mailer.sendTo({ to, subject, text });
    } catch {
      this.logger.warn('Account deletion email could not be sent');
    }
  }
}
