import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import type { AgeDeclarationSource } from '../lib/age-policy.types';

/**
 * One self-declared birth year and month per account. Data minimisation:
 * no day of birth, and nothing is stored when the declared age is below
 * the minimum (only `underMinimum: true`, so the account stays locked).
 * Users cannot change it themselves; an admin reset re-prompts them.
 */
@Schema({ collection: 'user_age_declarations', timestamps: true })
export class UserAgeDeclaration {
  @Prop({ type: Types.ObjectId, required: true, unique: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: Number, default: null })
  birthYear!: number | null;

  @Prop({ type: Number, default: null, min: 1, max: 12 })
  birthMonth!: number | null;

  @Prop({ type: Boolean, default: false })
  underMinimum!: boolean;

  @Prop({ type: String, required: true })
  source!: AgeDeclarationSource;

  @Prop({ type: Date, required: true })
  declaredAt!: Date;
}

export type UserAgeDeclarationDocument = HydratedDocument<UserAgeDeclaration>;
export const UserAgeDeclarationSchema =
  SchemaFactory.createForClass(UserAgeDeclaration);
