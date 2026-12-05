import { randomUUID } from 'crypto';
import { Injectable, Logger, Optional } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection, Types, mongo } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserSchema } from '../../auth/schemas/user.schema';
import { Chat, ChatSchema } from '../../chat/schemas/chat.schema';
import { Clan, ClanSchema } from '../../clans/schemas/clan.schema';
import {
  ClanMember,
  ClanMemberSchema,
} from '../../clans/schemas/clan-member.schema';
import {
  MagicLink,
  MagicLinkSchema,
} from '../../auth/schemas/magic-link.schema';
import {
  SupportContact,
  SupportContactSchema,
} from '../../support/schemas/support-contact.schema';
import { BCRYPT_SALT_ROUNDS } from '../../common/constants/bcrypt';
import { ReceiptsService } from '../../payments/receipts';
import { AgePolicyService } from '../../age-policy';
import { LegalService } from '../../legal/legal.service';
import {
  DELETED_USER_LABEL,
  ERASURE_PLAN,
  type ErasureStep,
  type ModelRef,
  stepKey,
} from './erasure-plan';

export type ErasureSummary = Record<string, number>;

/**
 * Builds a `$pull` update. The driver's `PullOperator<Document>` typing does
 * not accept computed keys, so the cast is needed for these generic steps.
 */
function pull(
  field: string,
  condition: unknown,
): mongo.UpdateFilter<mongo.Document> {
  return {
    $pull: { [field]: condition },
  } as mongo.UpdateFilter<mongo.Document>;
}

/**
 * Erases (or anonymises, for shared records) everything that identifies a
 * user. Idempotent: running it twice for the same user is safe, so a failed
 * run can simply be retried by the cron.
 */
@Injectable()
export class AccountErasureService {
  private readonly logger = new Logger(AccountErasureService.name);

  constructor(
    @InjectConnection() private readonly connection: Connection,
    // Optional so the erasure core stays testable in isolation; in the app
    // both are always provided (ReceiptsModule import, global AgePolicyModule).
    @Optional() private readonly receipts?: ReceiptsService,
    @Optional() private readonly agePolicy?: AgePolicyService,
    @Optional() private readonly legal?: LegalService,
  ) {}

  async eraseUser(userId: string): Promise<ErasureSummary> {
    const oid = new Types.ObjectId(userId);
    const ids: Array<string | Types.ObjectId> = [userId, oid];
    const summary: ErasureSummary = {};

    const users = this.collection({ name: User.name, schema: UserSchema });
    const user = await users.findOne(
      { _id: oid },
      { projection: { email: 1 } },
    );
    const rawEmail: unknown = user?.email;
    const email =
      typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : undefined;

    // Clans first: leadership has to move before the member rows vanish.
    summary['Clan:leave'] = await this.leaveClans(oid);

    // Purchase receipts are kept for the legal retention period but lose
    // every identifying field (PAYMENTS-CRYPTO lane).
    if (this.receipts) {
      summary['PurchaseReceipt:pseudonymise'] = (
        await this.receipts.pseudonymiseUser(userId)
      ).pseudonymised;
    }
    // Age declarations (MINORS lane).
    if (this.agePolicy) {
      await this.agePolicy.deleteForUser(userId);
      summary['UserAgeDeclaration:delete'] = 1;
    }
    // Terms acceptance history (LEGAL-PAGES lane).
    if (this.legal) {
      summary['TermsAcceptance:delete'] =
        await this.legal.deleteForUser(userId);
    }

    for (const step of ERASURE_PLAN) {
      summary[stepKey(step)] = await this.runStep(step, ids);
    }

    summary['Chat:deleteEmpty'] = (
      await this.collection({ name: Chat.name, schema: ChatSchema }).deleteMany(
        { users: { $size: 0 } },
      )
    ).deletedCount;

    if (email) {
      summary['MagicLink:byEmail'] = (
        await this.collection({
          name: MagicLink.name,
          schema: MagicLinkSchema,
        }).deleteMany({ email })
      ).deletedCount;
      summary['SupportContact:byEmail'] = (
        await this.collection({
          name: SupportContact.name,
          schema: SupportContactSchema,
        }).deleteMany({ email })
      ).deletedCount;
    }

    summary['User:anonymize'] = await this.anonymizeUser(users, oid);
    this.logger.log(`Account erasure finished for ${userId}`);
    return summary;
  }

  private async runStep(
    step: ErasureStep,
    ids: Array<string | Types.ObjectId>,
  ): Promise<number> {
    const col = this.collection(step.model);
    switch (step.kind) {
      case 'delete': {
        const filter = {
          $or: step.fields.map((field) => ({ [field]: { $in: ids } })),
        };
        return (await col.deleteMany(filter)).deletedCount;
      }
      case 'pullValue': {
        const res = await col.updateMany(
          { [step.arrayField]: { $in: ids } },
          pull(step.arrayField, { $in: ids }),
        );
        return res.modifiedCount;
      }
      case 'pullObject': {
        const path = `${step.arrayField}.${step.idField}`;
        const res = await col.updateMany(
          { [path]: { $in: ids } },
          pull(step.arrayField, { [step.idField]: { $in: ids } }),
        );
        return res.modifiedCount;
      }
      case 'scrubArray': {
        const path = `${step.arrayField}.${step.idField}`;
        const $set: Record<string, unknown> = {};
        for (const [field, value] of Object.entries(step.set)) {
          $set[`${step.arrayField}.$[entry].${field}`] = value;
        }
        const res = await col.updateMany(
          { [path]: { $in: ids } },
          { $set },
          { arrayFilters: [{ [`entry.${step.idField}`]: { $in: ids } }] },
        );
        return res.modifiedCount;
      }
    }
  }

  /**
   * Removes the user from every clan. A clan they lead is handed to the
   * longest-standing remaining member, or deleted if nobody is left.
   */
  private async leaveClans(oid: Types.ObjectId): Promise<number> {
    const clanCol = this.collection({ name: Clan.name, schema: ClanSchema });
    const memberCol = this.collection({
      name: ClanMember.name,
      schema: ClanMemberSchema,
    });

    const clans = await clanCol
      .find(
        { $or: [{ leaderId: oid }, { memberUserIds: oid }] },
        { projection: { _id: 1, leaderId: 1 } },
      )
      .toArray();

    for (const clan of clans) {
      const leaderId: unknown = clan.leaderId;
      if (leaderId instanceof Types.ObjectId && leaderId.equals(oid)) {
        const successor = await memberCol.findOne(
          { clanId: clan._id, userId: { $ne: oid } },
          { sort: { createdAt: 1 }, projection: { userId: 1 } },
        );
        if (!successor) {
          await memberCol.deleteMany({ clanId: clan._id });
          await clanCol.deleteOne({ _id: clan._id });
          continue;
        }
        await memberCol.updateOne(
          { clanId: clan._id, userId: successor.userId },
          { $set: { role: 'leader' } },
        );
        await clanCol.updateOne(
          { _id: clan._id },
          { $set: { leaderId: successor.userId } },
        );
      }
      await clanCol.updateOne(
        { _id: clan._id, memberUserIds: oid },
        { ...pull('memberUserIds', oid), $inc: { memberCount: -1 } },
      );
    }
    await memberCol.deleteMany({ userId: oid });
    return clans.length;
  }

  /**
   * Keeps the user document as an anonymous tombstone so that retained
   * records (payments, shared games) still resolve to "Deleted user" and
   * never to a real identity.
   */
  private async anonymizeUser(
    users: mongo.Collection,
    oid: Types.ObjectId,
  ): Promise<number> {
    const suffix = oid.toHexString();
    const unusablePassword = await bcrypt.hash(
      randomUUID(),
      BCRYPT_SALT_ROUNDS,
    );
    const res = await users.updateOne(
      { _id: oid },
      {
        $set: {
          email: `deleted-${suffix}@deleted.invalid`,
          passwordHash: unusablePassword,
          username: `deleted_${suffix}`,
          usernameNormalized: `deleted_${suffix}`,
          displayName: DELETED_USER_LABEL,
          blockedUsers: [],
          referredBy: null,
          countryCode: null,
          coins: 0,
          gems: 0,
          arcadeum: 0,
          equippedAvatarId: null,
          equippedBadgeId: null,
          equippedNameColorId: null,
          equippedBannerId: null,
          equippedAuraId: null,
          equippedFrameId: null,
          equippedGameSkinId: null,
          equippedBackgroundId: null,
          blockedReason: null,
          deletedAt: new Date(),
        },
        $unset: { emailEncrypted: '', emailBlindIndex: '', referralCode: '' },
      },
    );
    return res.modifiedCount;
  }

  /**
   * Native driver collection for a model. The plan uses the driver directly
   * (not typed Mongoose models) because the steps are generic over many
   * schemas and the documents are only matched and updated, never hydrated.
   */
  private collection(ref: ModelRef): mongo.Collection {
    const model =
      this.connection.models[ref.name] ??
      this.connection.model(ref.name, ref.schema);
    return model.collection;
  }
}
