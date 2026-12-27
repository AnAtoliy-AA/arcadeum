import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, QueryFilter } from 'mongoose';
import { NotificationDispatcher } from '../notifications/notifications.dispatcher';
import { NotificationsService } from '../notifications/notifications.service';
import {
  Announcement,
  AnnouncementDocument,
  SEVERITY_RANK,
  type AnnouncementAudience,
  type AnnouncementLocale,
  type AnnouncementSeverity,
} from './schemas/announcement.schema';
import { escapeRegExp } from '../common/utils/escape-regexp';
import { buildActiveFilter, deriveStatus } from './lib/announcement-status';
import type {
  AnnouncementAdminItem,
  AnnouncementContentMap,
  AnnouncementsAdminListResponse,
  AnnouncementPublicItem,
  AnnouncementLocaleContentItem,
  AnnouncementStatus,
} from './interfaces/announcement.interface';
import type { CreateAnnouncementDto } from './dto/create-announcement.dto';
import type { UpdateAnnouncementDto } from './dto/update-announcement.dto';
import type { AdminAnnouncementsStatus } from './dto/list-admin-announcements.dto';

interface PopulatedCreator {
  _id: Types.ObjectId;
  displayName?: string | null;
}

interface AnnouncementLean {
  _id: Types.ObjectId;
  severity: AnnouncementSeverity;
  severityRank: number;
  audience: AnnouncementAudience;
  startsAt: Date | null;
  endsAt: Date | null;
  content: AnnouncementContentMap;
  createdBy: Types.ObjectId | PopulatedCreator;
  createdAt: Date;
  updatedAt: Date;
}

interface ListForAdminArgs {
  page?: number;
  pageSize?: number;
  q?: string;
  status?: AdminAnnouncementsStatus;
  severity?: AnnouncementSeverity;
}

@Injectable()
export class AnnouncementsService {
  private readonly logger = new Logger(AnnouncementsService.name);
  private static readonly ACTIVE_CACHE_TTL_MS = 30_000;

  constructor(
    @InjectModel(Announcement.name)
    private readonly model: Model<AnnouncementDocument>,
    private readonly notificationDispatcher: NotificationDispatcher,
    private readonly notificationsService: NotificationsService,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  async listForAdmin(
    args: ListForAdminArgs,
  ): Promise<AnnouncementsAdminListResponse> {
    if (args.severity !== undefined && typeof args.severity !== 'string') {
      throw new BadRequestException('Invalid severity');
    }
    if (args.q !== undefined && typeof args.q !== 'string') {
      throw new BadRequestException('Invalid query');
    }
    if (args.status !== undefined && typeof args.status !== 'string') {
      throw new BadRequestException('Invalid status');
    }
    const page = args.page ?? 1;
    const pageSize = args.pageSize ?? 25;
    const now = new Date();

    const filter: QueryFilter<AnnouncementDocument> = {};
    if (args.severity) filter.severity = args.severity;
    if (args.q && args.q.trim()) {
      const escaped = escapeRegExp(args.q.trim());
      filter['content.en.title'] = { $regex: escaped, $options: 'i' };
    }
    if (args.status === 'active') {
      Object.assign(filter, buildActiveFilter(now));
    } else if (args.status === 'scheduled') {
      filter.startsAt = { $gt: now };
    } else if (args.status === 'expired') {
      filter.endsAt = { $ne: null, $lte: now };
    }

    const [docs, total] = await Promise.all([
      this.model
        .find(filter)
        .populate('createdBy', '_id displayName')
        .sort({ severityRank: -1, startsAt: -1, _id: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .lean<AnnouncementLean[]>(),
      this.model.countDocuments(filter),
    ]);

    const items = docs.map((d) => this.toAdminItem(d, now));
    return { items, total, page, pageSize };
  }

  async getActiveForCaller(
    isAuthenticated: boolean,
    locale: AnnouncementLocale,
  ): Promise<AnnouncementPublicItem | null> {
    const cacheKey = `announcement:active:${isAuthenticated ? 'auth' : 'anon'}:${locale}`;
    const cached = await this.cache.get<AnnouncementPublicItem | null>(
      cacheKey,
    );
    if (cached !== undefined) return cached;

    const now = new Date();
    const audienceFilter: QueryFilter<AnnouncementDocument> = isAuthenticated
      ? { audience: { $in: ['all', 'authenticated'] } }
      : { audience: { $in: ['all', 'anonymous'] } };
    const filter: QueryFilter<AnnouncementDocument> = {
      ...buildActiveFilter(now),
      ...audienceFilter,
    };
    const doc = await this.model
      .findOne(filter)
      .sort({ severityRank: -1, startsAt: -1, _id: -1 })
      .lean<AnnouncementLean | null>();
    const result = doc ? this.toPublicItem(doc, locale) : null;
    await this.cache.set(
      cacheKey,
      result,
      AnnouncementsService.ACTIVE_CACHE_TTL_MS,
    );
    return result;
  }

  async create(
    body: CreateAnnouncementDto,
    requesterUserId: string,
  ): Promise<AnnouncementAdminItem> {
    if (!Types.ObjectId.isValid(requesterUserId)) {
      throw new BadRequestException({ code: 'INVALID_USER_ID' });
    }
    const audience = body.audience ?? 'all';
    const created = (await this.model.create({
      severity: body.severity,
      severityRank: SEVERITY_RANK[body.severity],
      audience,
      startsAt: body.startsAt ?? null,
      endsAt: body.endsAt ?? null,
      content: body.content,
      createdBy: new Types.ObjectId(requesterUserId),
    })) as { _id: Types.ObjectId };

    const announcement = await this.findById(created._id.toString());
    await this.maybeDispatchAnnouncementNotification(
      created._id,
      audience,
      body,
    );
    await this.clearActiveCache();
    return announcement;
  }

  private async clearActiveCache(): Promise<void> {
    const auths = ['auth', 'anon'];
    const locales = ['en', 'ru', 'es', 'fr', 'by'];
    for (const auth of auths) {
      for (const locale of locales) {
        await this.cache
          .del(`announcement:active:${auth}:${locale}`)
          .catch(() => {});
      }
    }
  }

  private async maybeDispatchAnnouncementNotification(
    announcementId: Types.ObjectId,
    audience: AnnouncementAudience,
    body: CreateAnnouncementDto,
  ): Promise<void> {
    if (audience === 'anonymous') return;
    const startsAt = body.startsAt ?? null;
    if (startsAt && startsAt.getTime() > Date.now()) return;
    try {
      const optedIn =
        await this.notificationsService.listUserIdsWithCategoryEnabled(
          'announcement_new',
        );
      if (optedIn.length === 0) return;
      const title = body.content.en?.title ?? 'Announcement';
      const excerpt = (body.content.en?.body ?? '').slice(0, 140);
      await this.notificationDispatcher.dispatchMany(
        optedIn.map((id) => id.toHexString()),
        {
          category: 'announcement_new',
          titleKey: 'notifications.announcement_new.title',
          bodyKey: 'notifications.announcement_new.body',
          i18nParams: { title, excerpt },
          url: `/announcements/${announcementId.toHexString()}`,
          data: { announcementId: announcementId.toHexString() },
        },
      );
    } catch (err) {
      this.logger.warn(`announcement_new dispatch failed: ${String(err)}`);
    }
  }

  async update(
    id: string,
    body: UpdateAnnouncementDto,
  ): Promise<AnnouncementAdminItem> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException({ code: 'INVALID_ANNOUNCEMENT_ID' });
    }
    const $set: Record<string, unknown> = {};
    if (body.severity !== undefined) {
      $set.severity = body.severity;
      $set.severityRank = SEVERITY_RANK[body.severity];
    }
    if (body.audience !== undefined) $set.audience = body.audience;
    if (body.startsAt !== undefined) $set.startsAt = body.startsAt;
    if (body.endsAt !== undefined) $set.endsAt = body.endsAt;
    if (body.content !== undefined) $set.content = body.content;

    const updated = await this.model
      .findByIdAndUpdate(id, { $set }, { returnDocument: 'after' })
      .lean<AnnouncementLean | null>();
    if (!updated) {
      throw new NotFoundException({ code: 'ANNOUNCEMENT_NOT_FOUND' });
    }
    await this.clearActiveCache();
    return this.findById(id);
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException({ code: 'INVALID_ANNOUNCEMENT_ID' });
    }
    const result = await this.model.findByIdAndDelete(id).lean();
    if (!result) {
      throw new NotFoundException({ code: 'ANNOUNCEMENT_NOT_FOUND' });
    }
    await this.clearActiveCache();
  }

  async findById(id: string): Promise<AnnouncementAdminItem> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException({ code: 'INVALID_ANNOUNCEMENT_ID' });
    }
    const doc = await this.model
      .findById(id)
      .populate('createdBy', '_id displayName')
      .lean<AnnouncementLean | null>();
    if (!doc) {
      throw new NotFoundException({ code: 'ANNOUNCEMENT_NOT_FOUND' });
    }
    return this.toAdminItem(doc, new Date());
  }

  private toAdminItem(d: AnnouncementLean, now: Date): AnnouncementAdminItem {
    const status: AnnouncementStatus = deriveStatus(
      d.startsAt ?? null,
      d.endsAt ?? null,
      now,
    );
    const createdBy = this.extractCreator(d.createdBy);
    return {
      id: d._id.toString(),
      severity: d.severity,
      audience: d.audience,
      startsAt: d.startsAt?.toISOString() ?? null,
      endsAt: d.endsAt?.toISOString() ?? null,
      content: d.content,
      createdBy,
      createdAt: d.createdAt.toISOString(),
      updatedAt: d.updatedAt.toISOString(),
      status,
    };
  }

  private extractCreator(
    raw: Types.ObjectId | PopulatedCreator,
  ): { id: string; displayName: string | null } | null {
    if (raw instanceof Types.ObjectId) {
      return { id: raw.toString(), displayName: null };
    }
    if (raw && typeof raw === 'object' && '_id' in raw) {
      return {
        id: raw._id.toString(),
        displayName: raw.displayName ?? null,
      };
    }
    return null;
  }

  private toPublicItem(
    d: AnnouncementLean,
    locale: AnnouncementLocale,
  ): AnnouncementPublicItem {
    const localized: AnnouncementLocaleContentItem =
      d.content[locale] ?? d.content.en;
    const out: AnnouncementPublicItem = {
      id: d._id.toString(),
      severity: d.severity,
      updatedAt: d.updatedAt.toISOString(),
      title: localized.title,
    };
    if (localized.body) out.body = localized.body;
    if (localized.ctaLabel) out.ctaLabel = localized.ctaLabel;
    if (localized.ctaHref) out.ctaHref = localized.ctaHref;
    return out;
  }
}
