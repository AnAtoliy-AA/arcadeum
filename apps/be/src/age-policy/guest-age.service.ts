import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  GuestAgeConfirmation,
  GuestAgeConfirmationDocument,
} from './schemas/guest-age-confirmation.schema';
import { AgePolicyService } from './age-policy.service';
import {
  bandForAge,
  capabilitiesFor,
  chatScopeFor,
  computeAge,
  isPlausibleBirth,
} from './lib/age-policy.rules';
import type {
  AgeBand,
  AgeCapability,
  BirthYearMonth,
  GuestAgeStatus,
} from './lib/age-policy.types';
import { AgeRestrictedException } from './age-restricted.exception';

const DAY_MS = 24 * 60 * 60 * 1000;
const GUEST_ID_REGEX = /^anon_[0-9a-f-]{4,64}$/;

export function isGuestId(id: string | null | undefined): id is string {
  return typeof id === 'string' && GUEST_ID_REGEX.test(id);
}

/**
 * Lightweight age confirmation for guests (anonymous ids) before chat.
 * Guests can never purchase or use crypto: those need an account.
 * Only the resulting band is stored, with a TTL.
 */
@Injectable()
export class GuestAgeService {
  constructor(
    @InjectModel(GuestAgeConfirmation.name)
    private readonly confirmations: Model<GuestAgeConfirmationDocument>,
    private readonly policy: AgePolicyService,
  ) {}

  async getStatus(guestId: string): Promise<GuestAgeStatus> {
    const doc = isGuestId(guestId)
      ? await this.confirmations.findOne({ guestId }).lean().exec()
      : null;
    return this.toStatus(doc?.band ?? 'undeclared', doc?.ageAtConfirmation);
  }

  /**
   * Record a guest's answer. An under-minimum answer is sticky until it
   * expires, so the gate cannot simply be retried with another year.
   */
  async confirm(guestId: string, dob: BirthYearMonth): Promise<GuestAgeStatus> {
    if (!isGuestId(guestId)) throw new BadRequestException('guest_required');
    const now = this.policy.now();
    if (!isPlausibleBirth(dob, now)) {
      throw new BadRequestException('age_invalid');
    }
    const existing = await this.confirmations
      .findOne({ guestId })
      .lean()
      .exec();
    if (existing && existing.expiresAt.getTime() > now.getTime()) {
      return this.toStatus(existing.band, existing.ageAtConfirmation);
    }
    const age = computeAge(dob, now);
    // Guests have no country on file: use the most conservative consent age.
    const band = bandForAge(this.policy.getConfig(), age, null);
    const ttl = this.policy.getConfig().guestConfirmationTtlDays * DAY_MS;
    await this.confirmations.updateOne(
      { guestId },
      {
        $set: {
          band,
          ageAtConfirmation: band === 'under_minimum' ? null : age,
          expiresAt: new Date(now.getTime() + ttl),
        },
      },
      { upsert: true },
    );
    return this.toStatus(band, age);
  }

  async can(guestId: string, capability: AgeCapability): Promise<boolean> {
    return (await this.getStatus(guestId)).capabilities[capability];
  }

  async assertCan(guestId: string, capability: AgeCapability): Promise<void> {
    const status = await this.getStatus(guestId);
    if (!status.capabilities[capability]) {
      throw new AgeRestrictedException(capability, status.band);
    }
  }

  private toStatus(
    band: AgeBand,
    age: number | null | undefined,
  ): GuestAgeStatus {
    const config = this.policy.getConfig();
    const base = capabilitiesFor(config, band, age ?? null);
    // Guests never get commerce, crypto, prizes, marketing or a profile.
    const capabilities = {
      ...base,
      account: false,
      chat_friends: false,
      public_profile: false,
      public_activity: false,
      purchases: false,
      crypto: false,
      prize_tournaments: false,
      marketing: false,
      // Undeclared guests must confirm before any chat.
      chat_public: band === 'undeclared' ? false : base.chat_public,
    };
    return {
      confirmed: band !== 'undeclared',
      band,
      minimumAge: this.policy.getMinimumAge(),
      capabilities,
      chatScope: chatScopeFor(capabilities),
    };
  }
}
