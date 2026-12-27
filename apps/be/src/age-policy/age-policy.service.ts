import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { SessionRevocationService } from '../auth/sessions/session-revocation.service';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from '../auth/schemas/user.schema';
import {
  UserAgeDeclaration,
  UserAgeDeclarationDocument,
} from './schemas/user-age-declaration.schema';
import { buildAgePolicyConfig, minimumAgeFor } from './lib/age-policy.config';
import {
  bandForAge,
  capabilitiesFor,
  chatScopeFor,
  computeAge,
  consentAgeFor,
  isPlausibleBirth,
} from './lib/age-policy.rules';
import type {
  AdminAgeStatus,
  AgeBand,
  AgeCapability,
  AgeDeclarationSource,
  AgePolicyConfig,
  AgeStatus,
  BirthYearMonth,
  ChatScope,
} from './lib/age-policy.types';
import { AgeRestrictedException } from './age-restricted.exception';

/** Block reason written when a declared age is below the minimum. */
export const AGE_BLOCK_REASON = 'age_under_minimum';

const CACHE_TTL_MS = 30_000;
const CACHE_MAX_ENTRIES = 10_000;

interface Snapshot {
  declaration: Pick<
    UserAgeDeclaration,
    'birthYear' | 'birthMonth' | 'underMinimum' | 'source' | 'declaredAt'
  > | null;
  countryCode: string | null;
  at: number;
}

interface Evaluated {
  band: AgeBand;
  age: number | null;
  consentAge: number;
}

/**
 * Single source of truth for age-based rules. Other modules (chat,
 * payments, crypto, tournaments, profile, activity feed) call `assertCan`
 * / `can` / `filterVisible` instead of re-implementing the policy.
 */
@Injectable()
export class AgePolicyService {
  private readonly config: AgePolicyConfig;
  private readonly cache = new Map<string, Snapshot>();

  constructor(
    configService: ConfigService,
    @InjectModel(UserAgeDeclaration.name)
    private readonly declarations: Model<UserAgeDeclarationDocument>,
    @InjectModel(User.name) private readonly users: Model<UserDocument>,
    @Optional() private readonly sessions?: SessionRevocationService,
  ) {
    this.config = buildAgePolicyConfig((key) => configService.get<string>(key));
  }

  getConfig(): AgePolicyConfig {
    return this.config;
  }

  getMinimumAge(): number {
    return minimumAgeFor(this.config);
  }

  /** Exposed for tests and callers that keep their own clock. */
  now(): Date {
    return new Date();
  }

  // ---------------------------------------------------------------------
  // Queries
  // ---------------------------------------------------------------------

  async getStatus(userId: string): Promise<AgeStatus> {
    const snap = await this.load(userId);
    return this.toStatus(snap);
  }

  async getAdminStatus(userId: string): Promise<AdminAgeStatus> {
    if (!Types.ObjectId.isValid(userId)) throw new NotFoundException();
    const exists = await this.users.exists({ _id: userId });
    if (!exists) throw new NotFoundException('User not found');
    const snap = await this.load(userId, true);
    const ev = this.evaluate(snap);
    const d = snap.declaration;
    return {
      ...this.toStatus(snap),
      userId,
      birthYear: d?.birthYear ?? null,
      birthMonth: d?.birthMonth ?? null,
      age: ev.age,
      declaredAt: d?.declaredAt ? new Date(d.declaredAt).toISOString() : null,
      source: d?.source ?? null,
      countryCode: snap.countryCode,
      consentAge: ev.consentAge,
    };
  }

  async can(userId: string, capability: AgeCapability): Promise<boolean> {
    const status = await this.getStatus(userId);
    return status.capabilities[capability];
  }

  /** Throws 403 `age_restricted` (with the capability) when not allowed. */
  async assertCan(userId: string, capability: AgeCapability): Promise<void> {
    const status = await this.getStatus(userId);
    if (!status.capabilities[capability]) {
      throw new AgeRestrictedException(capability, status.band);
    }
  }

  async getChatScope(userId: string): Promise<ChatScope> {
    return (await this.getStatus(userId)).chatScope;
  }

  /**
   * Batch visibility check for public surfaces (activity feed, profile
   * lists). Returns the subset of `userIds` allowed to be shown by name.
   */
  async filterVisible(
    userIds: readonly string[],
    capability: Extract<AgeCapability, 'public_profile' | 'public_activity'>,
  ): Promise<Set<string>> {
    return (await this.classify(userIds, capability)).visible;
  }

  /**
   * The opposite view for lists that must mask people: ids of real accounts
   * (an account exists) that the policy keeps out of public view. Guests,
   * bots and ids without an account are never returned, so callers only
   * mask what actually has a name to protect.
   */
  async filterHidden(
    userIds: readonly string[],
    capability: Extract<
      AgeCapability,
      'public_profile' | 'public_activity'
    > = 'public_activity',
  ): Promise<Set<string>> {
    const { visible, known } = await this.classify(userIds, capability);
    return new Set([...known].filter((id) => !visible.has(id)));
  }

  private async classify(
    userIds: readonly string[],
    capability: Extract<AgeCapability, 'public_profile' | 'public_activity'>,
  ): Promise<{ visible: Set<string>; known: Set<string> }> {
    const ids = [...new Set(userIds)].filter((id) =>
      Types.ObjectId.isValid(id),
    );
    if (ids.length === 0) return { visible: new Set(), known: new Set() };
    const [decls, users] = await Promise.all([
      this.declarations
        .find({ userId: { $in: ids.map((id) => new Types.ObjectId(id)) } })
        .lean()
        .exec(),
      this.users
        .find({ _id: { $in: ids } }, { countryCode: 1 })
        .lean()
        .exec(),
    ]);
    const declByUser = new Map(decls.map((d) => [String(d.userId), d]));
    const countryByUser = new Map(
      users.map((u) => [String(u._id), u.countryCode ?? null]),
    );
    const visible = new Set<string>();
    for (const id of ids) {
      const snap: Snapshot = {
        declaration: declByUser.get(id) ?? null,
        countryCode: countryByUser.get(id) ?? null,
        at: Date.now(),
      };
      this.remember(id, snap);
      if (this.toStatus(snap).capabilities[capability]) visible.add(id);
    }
    return { visible, known: new Set(countryByUser.keys()) };
  }

  // ---------------------------------------------------------------------
  // Commands
  // ---------------------------------------------------------------------

  /**
   * Validate a registration before the account is created. Throws:
   * - 400 `age_required` when a birth date is required but missing,
   * - 400 `age_invalid` for impossible dates,
   * - 403 `age_below_minimum` when under the minimum. Nothing is stored.
   */
  assertRegistrationAllowed(dob: Partial<BirthYearMonth> | undefined): void {
    const complete =
      dob?.birthYear !== undefined && dob?.birthMonth !== undefined;
    if (!complete) {
      if (this.config.requireAtRegistration) {
        throw new BadRequestException('age_required');
      }
      return;
    }
    const full = dob as BirthYearMonth;
    if (!isPlausibleBirth(full, this.now())) {
      throw new BadRequestException('age_invalid');
    }
    if (computeAge(full, this.now()) < this.getMinimumAge()) {
      throw new ForbiddenException({
        message: 'age_below_minimum',
        minimumAge: this.getMinimumAge(),
      });
    }
  }

  /** Called by AuthService right after a successful registration. */
  async recordRegistration(
    userId: string,
    dob: Partial<BirthYearMonth> | undefined,
  ): Promise<void> {
    if (dob?.birthYear === undefined || dob?.birthMonth === undefined) return;
    await this.write(userId, dob as BirthYearMonth, 'registration');
  }

  /**
   * The once-only sign-in prompt for existing accounts. A user cannot
   * change an existing declaration (409); an admin reset re-opens it.
   * Below the minimum the account is locked and no birth date is kept.
   */
  async declare(userId: string, dob: BirthYearMonth): Promise<AgeStatus> {
    if (!isPlausibleBirth(dob, this.now())) {
      throw new BadRequestException('age_invalid');
    }
    const existing = await this.declarations.exists({
      userId: new Types.ObjectId(userId),
    });
    if (existing) throw new ConflictException('age_already_declared');
    await this.write(userId, dob, 'sign_in_prompt');
    return this.getStatus(userId);
  }

  /** Admin: forget the declaration so the user is asked again. */
  async adminReset(userId: string): Promise<AdminAgeStatus> {
    if (!Types.ObjectId.isValid(userId)) throw new NotFoundException();
    await this.declarations.deleteOne({ userId: new Types.ObjectId(userId) });
    await this.users.updateOne(
      { _id: userId, isBlocked: true, blockedReason: AGE_BLOCK_REASON },
      { $set: { isBlocked: false, blockedAt: null, blockedReason: null } },
    );
    this.sessions?.onAccountUnblocked(userId);
    this.cache.delete(userId);
    return this.getAdminStatus(userId);
  }

  /** Drop all age data of a user (account deletion / DATA-RIGHTS lane). */
  async deleteForUser(userId: string): Promise<void> {
    if (!Types.ObjectId.isValid(userId)) return;
    await this.declarations.deleteOne({ userId: new Types.ObjectId(userId) });
    this.cache.delete(userId);
  }

  /** Data export (DATA-RIGHTS lane): what we store about this user. */
  async exportForUser(userId: string): Promise<{
    birthYear: number | null;
    birthMonth: number | null;
    declaredAt: string | null;
    source: AgeDeclarationSource | null;
  } | null> {
    if (!Types.ObjectId.isValid(userId)) return null;
    const d = await this.declarations
      .findOne({ userId: new Types.ObjectId(userId) })
      .lean()
      .exec();
    if (!d) return null;
    return {
      birthYear: d.birthYear ?? null,
      birthMonth: d.birthMonth ?? null,
      declaredAt: d.declaredAt ? new Date(d.declaredAt).toISOString() : null,
      source: d.source ?? null,
    };
  }

  // ---------------------------------------------------------------------
  // Internals
  // ---------------------------------------------------------------------

  private async write(
    userId: string,
    dob: BirthYearMonth,
    source: AgeDeclarationSource,
  ): Promise<void> {
    const underMinimum = computeAge(dob, this.now()) < this.getMinimumAge();
    await this.declarations.updateOne(
      { userId: new Types.ObjectId(userId) },
      {
        $set: {
          // Data minimisation: no birth date kept for locked accounts.
          birthYear: underMinimum ? null : dob.birthYear,
          birthMonth: underMinimum ? null : dob.birthMonth,
          underMinimum,
          source,
          declaredAt: this.now(),
        },
      },
      { upsert: true },
    );
    if (underMinimum) {
      await this.users.updateOne(
        { _id: userId },
        {
          $set: {
            isBlocked: true,
            blockedAt: this.now(),
            blockedReason: AGE_BLOCK_REASON,
          },
        },
      );
      await this.sessions?.onAccountBlocked(userId);
    }
    this.cache.delete(userId);
  }

  private async load(userId: string, fresh = false): Promise<Snapshot> {
    const cached = this.cache.get(userId);
    if (!fresh && cached && Date.now() - cached.at < CACHE_TTL_MS) {
      return cached;
    }
    if (!Types.ObjectId.isValid(userId)) {
      return { declaration: null, countryCode: null, at: Date.now() };
    }
    const [declaration, user] = await Promise.all([
      this.declarations
        .findOne({ userId: new Types.ObjectId(userId) })
        .lean()
        .exec(),
      this.users.findById(userId, { countryCode: 1 }).lean().exec(),
    ]);
    const snap: Snapshot = {
      declaration: declaration ?? null,
      countryCode: user?.countryCode ?? null,
      at: Date.now(),
    };
    this.remember(userId, snap);
    return snap;
  }

  private remember(userId: string, snap: Snapshot): void {
    if (this.cache.size >= CACHE_MAX_ENTRIES) {
      const oldest: IteratorResult<string> = this.cache.keys().next();
      if (!oldest.done) this.cache.delete(oldest.value);
    }
    this.cache.set(userId, snap);
  }

  private evaluate(snap: Snapshot): Evaluated {
    const consentAge = consentAgeFor(this.config, snap.countryCode);
    const d = snap.declaration;
    if (!d) return { band: 'undeclared', age: null, consentAge };
    if (d.underMinimum || d.birthYear === null || d.birthMonth === null) {
      return { band: 'under_minimum', age: null, consentAge };
    }
    const age = computeAge(
      { birthYear: d.birthYear, birthMonth: d.birthMonth },
      this.now(),
    );
    return {
      band: bandForAge(this.config, age, snap.countryCode),
      age,
      consentAge,
    };
  }

  private toStatus(snap: Snapshot): AgeStatus {
    const ev = this.evaluate(snap);
    const capabilities = capabilitiesFor(this.config, ev.band, ev.age);
    return {
      mode: this.config.mode,
      declared: snap.declaration !== null,
      band: ev.band,
      minimumAge: this.getMinimumAge(),
      capabilities,
      chatScope: chatScopeFor(capabilities),
    };
  }
}
