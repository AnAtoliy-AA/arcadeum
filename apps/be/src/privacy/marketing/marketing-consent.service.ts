import { createHmac, timingSafeEqual } from 'crypto';
import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { resolveJwtSecret } from '../../common/utils/jwt-secret.util';
import {
  MarketingChannel,
  MarketingConsentSource,
  MarketingPreference,
  MarketingPreferenceDocument,
} from './marketing-preference.schema';

const HISTORY_LIMIT = 50;
/** Clearly marked placeholder until the owner sets the real address. */
export const POSTAL_ADDRESS_PLACEHOLDER =
  '[COMPANY POSTAL ADDRESS: set COMPANY_POSTAL_ADDRESS]';

export interface MarketingPreferencesView {
  emailMarketing: boolean;
  emailMarketingUpdatedAt: string | null;
  pushPromotions: boolean;
  pushPromotionsUpdatedAt: string | null;
}

export interface UpdateMarketingInput {
  emailMarketing?: boolean;
  pushPromotions?: boolean;
}

type PreferenceLean = MarketingPreference & { _id: Types.ObjectId };

/**
 * Marketing consent (GDPR / ePrivacy opt-in, CAN-SPAM opt-out). Any code
 * that sends a MARKETING email or PROMOTIONAL push must check
 * `canSend(userId, channel)` first, and every marketing email must carry
 * `emailFooter(userId)` (unsubscribe link + postal address) and the
 * `listUnsubscribeHeaders(userId)`.
 */
@Injectable()
export class MarketingConsentService {
  private readonly tokenKey: Buffer;

  constructor(
    @InjectModel(MarketingPreference.name)
    private readonly model: Model<MarketingPreferenceDocument>,
    private readonly config: ConfigService,
  ) {
    // Domain-separated from the JWT signing use of the same secret.
    this.tokenKey = createHmac('sha256', resolveJwtSecret(config))
      .update('marketing-unsubscribe-v1')
      .digest();
  }

  async get(userId: string): Promise<MarketingPreferencesView> {
    const row = await this.model
      .findOne({ userId: new Types.ObjectId(userId) })
      .lean<PreferenceLean | null>();
    return this.toView(row);
  }

  async update(
    userId: string,
    input: UpdateMarketingInput,
    source: MarketingConsentSource = 'settings',
  ): Promise<MarketingPreferencesView> {
    const current = await this.get(userId);
    const now = new Date();
    const $set: Record<string, unknown> = {};
    const events: Array<{
      channel: MarketingChannel;
      granted: boolean;
      at: Date;
      source: MarketingConsentSource;
    }> = [];
    if (
      typeof input.emailMarketing === 'boolean' &&
      input.emailMarketing !== current.emailMarketing
    ) {
      $set.emailMarketing = input.emailMarketing;
      $set.emailMarketingUpdatedAt = now;
      events.push({
        channel: 'email',
        granted: input.emailMarketing,
        at: now,
        source,
      });
    }
    if (
      typeof input.pushPromotions === 'boolean' &&
      input.pushPromotions !== current.pushPromotions
    ) {
      $set.pushPromotions = input.pushPromotions;
      $set.pushPromotionsUpdatedAt = now;
      events.push({
        channel: 'push',
        granted: input.pushPromotions,
        at: now,
        source,
      });
    }
    if (events.length === 0) return current;

    const row = await this.model
      .findOneAndUpdate(
        { userId: new Types.ObjectId(userId) },
        {
          $set,
          $push: { history: { $each: events, $slice: -HISTORY_LIMIT } },
        },
        { upsert: true, returnDocument: 'after' },
      )
      .lean<PreferenceLean | null>();
    return this.toView(row);
  }

  /** The single gate every marketing sender must call. */
  async canSend(userId: string, channel: MarketingChannel): Promise<boolean> {
    if (!Types.ObjectId.isValid(userId)) return false;
    const view = await this.get(userId);
    return channel === 'email' ? view.emailMarketing : view.pushPromotions;
  }

  /**
   * Bulk variant of `canSend`: the subset of `userIds` (24-hex ObjectIds)
   * that granted consent for `channel`. Used by batch senders (crons).
   */
  async consentedUserIds(
    userIds: string[],
    channel: MarketingChannel,
  ): Promise<Set<string>> {
    const valid = userIds.filter((id) => Types.ObjectId.isValid(id));
    if (valid.length === 0) return new Set();
    const field = channel === 'email' ? 'emailMarketing' : 'pushPromotions';
    const rows = await this.model
      .find(
        {
          userId: { $in: valid.map((id) => new Types.ObjectId(id)) },
          [field]: true,
        },
        { userId: 1 },
      )
      .lean<Array<{ userId: Types.ObjectId }>>();
    return new Set(rows.map((r) => r.userId.toHexString()));
  }

  /** Stateless, non-expiring unsubscribe token (CAN-SPAM: 30+ days valid). */
  createUnsubscribeToken(userId: string): string {
    const payload = Buffer.from(userId, 'utf8').toString('base64url');
    return `${payload}.${this.sign(payload)}`;
  }

  /** Unsubscribes from marketing email via a link; no sign-in needed. */
  async unsubscribe(
    token: string,
    source: MarketingConsentSource,
  ): Promise<void> {
    const userId = this.verifyToken(token);
    if (!userId) throw new BadRequestException({ code: 'INVALID_TOKEN' });
    await this.update(userId, { emailMarketing: false }, source);
  }

  unsubscribeUrl(userId: string): string {
    const token = encodeURIComponent(this.createUnsubscribeToken(userId));
    return `${this.webBaseUrl()}/unsubscribe?token=${token}`;
  }

  /** RFC 2369 / RFC 8058 headers for one-click unsubscribe in mail clients. */
  listUnsubscribeHeaders(userId: string): Record<string, string> {
    const token = encodeURIComponent(this.createUnsubscribeToken(userId));
    const api = this.apiBaseUrl();
    return {
      'List-Unsubscribe': `<${api}/privacy/marketing/unsubscribe/one-click?token=${token}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    };
  }

  /** Plain-text footer required on every marketing email. */
  emailFooter(userId: string): string {
    const address =
      this.config.get<string>('COMPANY_POSTAL_ADDRESS')?.trim() ||
      POSTAL_ADDRESS_PLACEHOLDER;
    return (
      '\n\n--\n' +
      'You receive this email because you opted in to news and offers.\n' +
      `Unsubscribe: ${this.unsubscribeUrl(userId)}\n` +
      address
    );
  }

  verifyToken(token: unknown): string | null {
    if (typeof token !== 'string' || token.length > 200) return null;
    const [payload, signature] = token.split('.');
    if (!payload || !signature) return null;
    const expected = Buffer.from(this.sign(payload));
    const actual = Buffer.from(signature);
    if (
      expected.length !== actual.length ||
      !timingSafeEqual(expected, actual)
    ) {
      return null;
    }
    const userId = Buffer.from(payload, 'base64url').toString('utf8');
    return Types.ObjectId.isValid(userId) ? userId : null;
  }

  private sign(payload: string): string {
    return createHmac('sha256', this.tokenKey)
      .update(payload)
      .digest('base64url');
  }

  private webBaseUrl(): string {
    const url =
      this.config.get<string>('WEB_BASE_URL') ??
      this.config.get<string>('NEXT_PUBLIC_WEB_URL');
    return url && /^https?:\/\//i.test(url)
      ? url.replace(/\/$/, '')
      : 'http://127.0.0.1:3000';
  }

  private apiBaseUrl(): string {
    const url = this.config.get<string>('API_PUBLIC_URL');
    return url && /^https?:\/\//i.test(url)
      ? url.replace(/\/$/, '')
      : `${this.webBaseUrl()}/api`;
  }

  private toView(row: PreferenceLean | null): MarketingPreferencesView {
    return {
      emailMarketing: row?.emailMarketing ?? false,
      emailMarketingUpdatedAt:
        row?.emailMarketingUpdatedAt?.toISOString() ?? null,
      pushPromotions: row?.pushPromotions ?? false,
      pushPromotionsUpdatedAt:
        row?.pushPromotionsUpdatedAt?.toISOString() ?? null,
    };
  }
}
