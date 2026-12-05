import { Injectable, Optional } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection, Types, mongo } from 'mongoose';
import { User, UserSchema } from '../../auth/schemas/user.schema';
import {
  WalletTransaction,
  WalletTransactionSchema,
} from '../../wallet/schemas/wallet-transaction.schema';
import {
  GemPurchase,
  GemPurchaseSchema,
} from '../../gems/schemas/gem-purchase.schema';
import {
  PaymentNote,
  PaymentNoteSchema,
} from '../../payments/schemas/payment-note.schema';
import {
  ArcRedeemedSignature,
  ArcRedeemedSignatureSchema,
} from '../../solana/schemas/arc-redeemed-signature.schema';
import {
  AccountDeletionRequest,
  AccountDeletionRequestSchema,
} from '../schemas/account-deletion-request.schema';
import { ERASURE_PLAN, type ModelRef } from '../erasure/erasure-plan';
import { ReceiptsService } from '../../payments/receipts';
import { AgePolicyService } from '../../age-policy';
import { LegalService } from '../../legal/legal.service';

/** Fields that are secrets or internal crypto material, never exported. */
const REDACTED_KEYS = new Set([
  'passwordHash',
  'tokenHash',
  'tokenId',
  'token',
  'encryptedDek',
  'emailEncrypted',
  'emailBlindIndex',
  'blockedReasonEncrypted',
  'keys',
  'payload',
  '__v',
]);

/** Records kept after deletion (legal retention) are still the user's data. */
const RETAINED_MODELS: readonly ModelRef[] = [
  { name: WalletTransaction.name, schema: WalletTransactionSchema },
  { name: GemPurchase.name, schema: GemPurchaseSchema },
  { name: PaymentNote.name, schema: PaymentNoteSchema },
  { name: ArcRedeemedSignature.name, schema: ArcRedeemedSignatureSchema },
  { name: AccountDeletionRequest.name, schema: AccountDeletionRequestSchema },
];

/** Upper bound per collection so one huge history cannot exhaust memory. */
const MAX_DOCS_PER_COLLECTION = 20_000;

export interface UserDataExport {
  format: 'arcadeum-personal-data-export';
  version: 1;
  generatedAt: string;
  userId: string;
  notes: string[];
  account: Record<string, unknown> | null;
  collections: Record<string, unknown[]>;
}

/** Recursively converts BSON values to JSON-safe values and drops secrets. */
export function sanitizeForExport(value: unknown): unknown {
  if (value === null || value === undefined) return value ?? null;
  if (value instanceof Types.ObjectId) return value.toHexString();
  if (value instanceof Date) return value.toISOString();
  if (Buffer.isBuffer(value)) return undefined;
  if (Array.isArray(value)) return value.map((v) => sanitizeForExport(v));
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, v] of Object.entries(value as Record<string, unknown>)) {
      if (REDACTED_KEYS.has(key)) continue;
      const clean = sanitizeForExport(v);
      if (clean !== undefined) out[key] = clean;
    }
    return out;
  }
  return value;
}

/**
 * Gathers every record linked to a user, using the same collection map as
 * account erasure (so export and deletion cannot drift apart) plus the
 * records retained after deletion.
 */
@Injectable()
export class UserDataCollectorService {
  constructor(
    @InjectConnection() private readonly connection: Connection,
    @Optional() private readonly receipts?: ReceiptsService,
    @Optional() private readonly agePolicy?: AgePolicyService,
    @Optional() private readonly legal?: LegalService,
  ) {}

  async collect(userId: string): Promise<UserDataExport> {
    const oid = new Types.ObjectId(userId);
    const ids: Array<string | Types.ObjectId> = [userId, oid];
    const collections: Record<string, unknown[]> = {};

    const account = await this.collection({
      name: User.name,
      schema: UserSchema,
    }).findOne({ _id: oid });

    for (const step of ERASURE_PLAN) {
      const col = this.collection(step.model);
      const name = step.model.name;
      let rows: unknown[];
      if (step.kind === 'delete') {
        rows = await col
          .find({ $or: step.fields.map((f) => ({ [f]: { $in: ids } })) })
          .limit(MAX_DOCS_PER_COLLECTION)
          .toArray();
      } else if (step.kind === 'pullValue') {
        // Shared container (e.g. a chat): export only that the user is in it.
        rows = await col
          .find(
            { [step.arrayField]: { $in: ids } },
            { projection: { _id: 1, chatId: 1 } },
          )
          .limit(MAX_DOCS_PER_COLLECTION)
          .toArray();
      } else {
        // Shared record: export only the user's own entries in it.
        const path = `${step.arrayField}.${step.idField}`;
        const docs = await col
          .find(
            { [path]: { $in: ids } },
            { projection: { _id: 1, [step.arrayField]: 1 } },
          )
          .limit(MAX_DOCS_PER_COLLECTION)
          .toArray();
        const idStrings = new Set([userId]);
        rows = docs.map((doc) => {
          const entries: unknown = doc[step.arrayField];
          const own = Array.isArray(entries)
            ? entries.filter((e: unknown) => {
                if (typeof e !== 'object' || e === null) return false;
                const id: unknown = (e as Record<string, unknown>)[
                  step.idField
                ];
                return idStrings.has(String(id));
              })
            : [];
          return { _id: doc._id, [step.arrayField]: own };
        });
      }
      if (rows.length > 0) {
        collections[name] = [
          ...(collections[name] ?? []),
          ...rows.map((r) => sanitizeForExport(r)),
        ];
      }
    }

    for (const model of RETAINED_MODELS) {
      const rows = await this.collection(model)
        .find({ userId: { $in: ids } })
        .limit(MAX_DOCS_PER_COLLECTION)
        .toArray();
      if (rows.length > 0) {
        collections[model.name] = rows.map((r) => sanitizeForExport(r));
      }
    }

    if (this.receipts) {
      const receipts = await this.receipts.listForUser(userId, 1000);
      if (receipts.length > 0) {
        collections.PurchaseReceipt = receipts.map((r) => sanitizeForExport(r));
      }
    }
    if (this.agePolicy) {
      const age = await this.agePolicy.exportForUser(userId);
      if (age) collections.UserAgeDeclaration = [age];
    }
    if (this.legal) {
      const terms = await this.legal.listForUser(userId);
      if (terms.length > 0) collections.TermsAcceptance = terms;
    }

    return {
      format: 'arcadeum-personal-data-export',
      version: 1,
      generatedAt: new Date().toISOString(),
      userId,
      notes: [
        'Each key in "collections" is one type of record linked to your account.',
        'Shared records (games, chats, leagues, events, tournaments) only include your own entries.',
        'Passwords, tokens and encryption keys are never included.',
      ],
      account: account
        ? (sanitizeForExport(account) as Record<string, unknown>)
        : null,
      collections,
    };
  }

  private collection(ref: ModelRef): mongo.Collection {
    const model =
      this.connection.models[ref.name] ??
      this.connection.model(ref.name, ref.schema);
    return model.collection;
  }
}
