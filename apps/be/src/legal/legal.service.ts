import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import {
  TermsAcceptance,
  type TermsAcceptanceDocument,
} from './schemas/terms-acceptance.schema';
import type {
  AcceptTermsDto,
  TermsAcceptanceResponse,
} from './dtos/accept-terms.dto';

const DAY_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class LegalService {
  constructor(
    @InjectModel(TermsAcceptance.name)
    private readonly acceptances: Model<TermsAcceptanceDocument>,
  ) {}

  /** Latest Terms version the user accepted, or nulls if none. */
  async getTermsAcceptance(userId: string): Promise<TermsAcceptanceResponse> {
    const latest = await this.acceptances
      .findOne({ userId })
      .sort({ acceptedAt: -1 })
      .lean()
      .exec();
    return {
      version: latest?.version ?? null,
      acceptedAt: latest ? new Date(latest.acceptedAt).toISOString() : null,
    };
  }

  /**
   * Records acceptance of a Terms version. Idempotent: accepting the version
   * that is already the latest returns the existing record.
   */
  async acceptTerms(
    userId: string,
    dto: AcceptTermsDto,
    now: Date = new Date(),
  ): Promise<TermsAcceptanceResponse> {
    const versionDate = Date.parse(`${dto.version}T00:00:00Z`);
    if (Number.isNaN(versionDate) || versionDate > now.getTime() + DAY_MS) {
      throw new BadRequestException('Unknown Terms version');
    }

    const current = await this.getTermsAcceptance(userId);
    if (current.version === dto.version) return current;

    const created = await this.acceptances.create({
      userId,
      version: dto.version,
      source: dto.source ?? 'prompt',
      acceptedAt: now,
    });
    return {
      version: created.version,
      acceptedAt: created.acceptedAt.toISOString(),
    };
  }

  /** All acceptance records of a user, oldest first (for data export). */
  async listForUser(userId: string): Promise<TermsAcceptanceResponse[]> {
    const rows = await this.acceptances
      .find({ userId })
      .sort({ acceptedAt: 1 })
      .lean()
      .exec();
    return rows.map((r) => ({
      version: r.version,
      acceptedAt: new Date(r.acceptedAt).toISOString(),
    }));
  }

  /** Removes a user's acceptance history (for account deletion). */
  async deleteForUser(userId: string): Promise<number> {
    const res = await this.acceptances.deleteMany({ userId }).exec();
    return res.deletedCount ?? 0;
  }
}
