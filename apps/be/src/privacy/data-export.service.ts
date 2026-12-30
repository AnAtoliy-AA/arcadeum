import { createHash, randomBytes } from 'crypto';
import { promisify } from 'util';
import { gunzip, gzip } from 'zlib';
import {
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { EconomySettingsService } from '../economy/economy-settings.service';
import {
  DataExportRequest,
  DataExportRequestDocument,
  DataExportStatus,
} from './schemas/data-export-request.schema';
import { UserDataCollectorService } from './export/user-data-collector.service';

const gzipAsync = promisify(gzip);
const gunzipAsync = promisify(gunzip);

const HOUR_MS = 60 * 60 * 1000;
const STUCK_PROCESSING_MS = HOUR_MS;
/** Mongo documents are capped at 16 MB; keep headroom for the other fields. */
const MAX_PAYLOAD_BYTES = 15 * 1024 * 1024;
const BATCH_SIZE = 5;

export interface DataExportView {
  id: string;
  status: DataExportStatus;
  requestedAt: string;
  completedAt: string | null;
  expiresAt: string | null;
  sizeBytes: number | null;
  /** Present once, right after the export becomes ready for this caller. */
  downloadToken?: string;
}

export interface DataExportStatusView {
  latest: DataExportView | null;
  /** When the user may request a new export (rate limit), or null if now. */
  nextAllowedAt: string | null;
  linkTtlHours: number;
}

export interface DataExportDownload {
  filename: string;
  body: Buffer;
}

type ExportLean = DataExportRequest & { _id: Types.ObjectId };

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class DataExportService {
  private readonly logger = new Logger(DataExportService.name);

  constructor(
    @InjectModel(DataExportRequest.name)
    private readonly exportModel: Model<DataExportRequestDocument>,
    private readonly collector: UserDataCollectorService,
    private readonly economy: EconomySettingsService,
  ) {}

  async getStatus(userId: string): Promise<DataExportStatusView> {
    const [latest, cooldownHours, linkTtlHours] = await Promise.all([
      this.latestFor(userId),
      this.cooldownHours(),
      this.linkTtlHours(),
    ]);
    return {
      latest: latest ? this.toView(latest) : null,
      nextAllowedAt: this.nextAllowedAt(latest, cooldownHours),
      linkTtlHours,
    };
  }

  async request(userId: string): Promise<DataExportStatusView> {
    const latest = await this.latestFor(userId);
    if (latest && ['pending', 'processing'].includes(latest.status)) {
      return this.getStatus(userId);
    }
    const nextAllowed = this.nextAllowedAt(latest, await this.cooldownHours());
    if (nextAllowed) {
      throw new HttpException(
        { code: 'EXPORT_RATE_LIMITED', nextAllowedAt: nextAllowed },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    const created = await this.exportModel.create({
      userId: new Types.ObjectId(userId),
      status: 'pending',
      requestedAt: new Date(),
    });
    // Generate right away; the cron picks it up again if this run dies.
    void this.generate(created._id).catch(() => undefined);
    return this.getStatus(userId);
  }

  /**
   * Issues a fresh download link for the user's ready export. Each call
   * rotates the token, so an older leaked link stops working.
   */
  async issueDownloadToken(
    userId: string,
    exportId: string,
  ): Promise<DataExportView> {
    if (!Types.ObjectId.isValid(exportId)) {
      throw new NotFoundException({ code: 'EXPORT_NOT_FOUND' });
    }
    const row = await this.exportModel
      .findOne({
        _id: new Types.ObjectId(exportId),
        userId: new Types.ObjectId(userId),
        status: { $eq: 'ready' },
        expiresAt: { $gt: new Date() },
      })
      .lean<ExportLean | null>();
    if (!row) throw new NotFoundException({ code: 'EXPORT_NOT_READY' });
    const token = randomBytes(32).toString('base64url');
    await this.exportModel.updateOne(
      { _id: row._id },
      { $set: { tokenHash: hashToken(token) } },
    );
    return { ...this.toView(row), downloadToken: token };
  }

  /** Resolves an expiring download link. Unauthenticated by design. */
  async download(token: string): Promise<DataExportDownload> {
    if (typeof token !== 'string' || token.length < 20 || token.length > 100) {
      throw new NotFoundException({ code: 'EXPORT_LINK_INVALID' });
    }
    const row = await this.exportModel
      .findOne({
        tokenHash: { $eq: hashToken(token) },
        status: { $eq: 'ready' },
        expiresAt: { $gt: new Date() },
      })
      .select('+payload userId requestedAt')
      .lean<ExportLean | null>();
    if (!row?.payload) {
      throw new NotFoundException({ code: 'EXPORT_LINK_INVALID' });
    }
    const raw = Buffer.isBuffer(row.payload)
      ? row.payload
      : Buffer.from((row.payload as unknown as { buffer: ArrayBuffer }).buffer);
    const date = row.requestedAt.toISOString().slice(0, 10);
    return {
      filename: `arcadeum-data-export-${date}.json`,
      body: await gunzipAsync(raw),
    };
  }

  /** Generates pending exports and expires old ones. */
  async processDue(now: Date = new Date()): Promise<{
    generated: number;
    expired: number;
  }> {
    const expired = await this.exportModel.updateMany(
      { status: 'ready', expiresAt: { $lte: now } },
      { $set: { status: 'expired', payload: null, tokenHash: null } },
    );
    const due = await this.exportModel
      .find({
        $or: [
          { status: 'pending' },
          {
            status: 'processing',
            updatedAt: { $lt: new Date(now.getTime() - STUCK_PROCESSING_MS) },
          },
        ],
      })
      .sort({ requestedAt: 1 })
      .limit(BATCH_SIZE)
      .select('_id')
      .lean<Array<{ _id: Types.ObjectId }>>();
    let generated = 0;
    for (const { _id } of due) {
      if (await this.generate(_id)) generated++;
    }
    return { generated, expired: expired.modifiedCount };
  }

  private async generate(id: Types.ObjectId): Promise<boolean> {
    const claimed = await this.exportModel.findOneAndUpdate(
      { _id: id, status: { $in: ['pending', 'processing'] } },
      { $set: { status: 'processing' } },
      { returnDocument: 'after' },
    );
    if (!claimed) return false;
    try {
      const data = await this.collector.collect(claimed.userId.toHexString());
      const payload = await gzipAsync(Buffer.from(JSON.stringify(data)));
      if (payload.length > MAX_PAYLOAD_BYTES) {
        throw new Error('EXPORT_TOO_LARGE');
      }
      const ttl = await this.linkTtlHours();
      const now = new Date();
      await this.exportModel.updateOne(
        { _id: id },
        {
          $set: {
            status: 'ready',
            completedAt: now,
            expiresAt: new Date(now.getTime() + ttl * HOUR_MS),
            payload,
            sizeBytes: payload.length,
            lastError: null,
          },
        },
      );
      return true;
    } catch (err) {
      const message =
        err instanceof Error && err.message === 'EXPORT_TOO_LARGE'
          ? 'EXPORT_TOO_LARGE'
          : 'GENERATION_FAILED';
      this.logger.error(`Data export ${String(id)} failed: ${message}`);
      await this.exportModel.updateOne(
        { _id: id },
        { $set: { status: 'failed', lastError: message } },
      );
      return false;
    }
  }

  private latestFor(userId: string): Promise<ExportLean | null> {
    return this.exportModel
      .findOne({ userId: new Types.ObjectId(userId) })
      .sort({ requestedAt: -1 })
      .lean<ExportLean | null>();
  }

  private nextAllowedAt(
    latest: ExportLean | null,
    cooldownHours: number,
  ): string | null {
    // A failed export never blocks a retry.
    if (!latest || latest.status === 'failed' || cooldownHours <= 0) {
      return null;
    }
    const next = latest.requestedAt.getTime() + cooldownHours * HOUR_MS;
    return next > Date.now() ? new Date(next).toISOString() : null;
  }

  private async cooldownHours(): Promise<number> {
    const v = await this.economy.getNumber('data_export_cooldown_hours');
    return Number.isFinite(v) && v > 0 ? v : 0;
  }

  private async linkTtlHours(): Promise<number> {
    const v = await this.economy.getNumber('data_export_link_ttl_hours');
    return Number.isFinite(v) && v > 0 ? v : 48;
  }

  private toView(row: ExportLean): DataExportView {
    return {
      id: row._id.toHexString(),
      status: row.status,
      requestedAt: row.requestedAt.toISOString(),
      completedAt: row.completedAt?.toISOString() ?? null,
      expiresAt: row.expiresAt?.toISOString() ?? null,
      sizeBytes: row.sizeBytes ?? null,
    };
  }
}
