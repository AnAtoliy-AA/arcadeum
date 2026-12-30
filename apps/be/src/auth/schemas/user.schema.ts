import { Schema, SchemaFactory, Prop } from '@nestjs/mongoose';
import { Document } from 'mongoose';

/** Available user roles */
export const USER_ROLES = [
  'free',
  'premium',
  'vip',
  'supporter',
  'moderator',
  'tester',
  'developer',
  'admin',
] as const;

export type UserRole = (typeof USER_ROLES)[number];

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true, index: true })
  email!: string;

  @Prop({ type: String })
  emailEncrypted?: string;

  @Prop({ type: String, sparse: true, index: true })
  emailBlindIndex?: string;

  @Prop({ required: true })
  passwordHash!: string;

  @Prop({ required: true })
  username!: string;

  @Prop({ required: true, unique: true })
  usernameNormalized!: string;

  @Prop({ trim: true })
  displayName?: string;

  @Prop({ type: String, enum: USER_ROLES, default: 'free' })
  role!: UserRole;

  @Prop({ type: [String], default: [] })
  blockedUsers!: string[];

  @Prop({ unique: true, sparse: true, trim: true, index: true })
  referralCode?: string;

  @Prop({ type: String, default: null })
  referredBy?: string | null;

  @Prop({ type: Number, default: 0, min: 0 })
  coins!: number;

  @Prop({ type: Number, default: 0, min: 0 })
  gems!: number;

  @Prop({ type: Number, default: 0, min: 0 })
  arcadeum!: number;

  @Prop({ type: Number, default: 0, min: 0 })
  xp!: number;

  @Prop({ type: Number, default: 0, min: 0 })
  prestige!: number;

  @Prop({ type: Number, default: 0, min: 0 })
  claimedLevel?: number;

  @Prop({ type: String, default: null })
  equippedAvatarId?: string | null;

  @Prop({ type: String, default: null })
  equippedBadgeId?: string | null;

  @Prop({ type: String, default: null })
  equippedNameColorId?: string | null;

  @Prop({ type: String, default: null })
  equippedBannerId?: string | null;

  @Prop({ type: String, default: null })
  equippedAuraId?: string | null;

  @Prop({ type: String, default: null })
  equippedFrameId?: string | null;

  @Prop({ type: String, default: null })
  equippedGameSkinId?: string | null;

  @Prop({ type: String, default: null })
  equippedBackgroundId?: string | null;

  /**
   * ISO 3166-1 alpha-2 country code, resolved from the user's IP at
   * registration/login. Used by the leaderboard to show the real country
   * flag and region. Null until the first successful geo lookup.
   */
  @Prop({ type: String, default: null })
  countryCode?: string | null;

  @Prop({ type: Boolean, default: false })
  isBlocked!: boolean;

  @Prop({ type: Date, default: null })
  blockedAt?: Date | null;

  @Prop({ type: String, default: null })
  blockedReason?: string | null;

  /** Set when a PayPal refund, reversal or dispute left the account owing gems. */
  @Prop({ type: Date, default: null })
  paymentFlaggedAt?: Date | null;

  @Prop({ type: String, default: null })
  paymentFlagReason?: string | null;

  @Prop({ type: Date, default: null })
  deletedAt?: Date | null;
}

export type UserDocument = User & Document & { id: string };
export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.pre<UserDocument>('save', function setNormalizedUsername() {
  if (this.isModified('username') && this.username) {
    this.usernameNormalized = this.username.toLowerCase();
  }
});

UserSchema.index({ username: 1 });
