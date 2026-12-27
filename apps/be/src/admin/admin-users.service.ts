import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { SessionRevocationService } from '../auth/sessions/session-revocation.service';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from '../auth/schemas/user.schema';
import type { UserRole } from '../auth/lib/roles';
import { escapeRegExp } from '../common/utils/escape-regexp';
import type {
  AdminUserItem,
  AdminUsersResponse,
} from './interfaces/admin-user.interface';

interface ListArgs {
  page?: number;
  pageSize?: number;
  q?: string;
  role?: UserRole;
  status?: 'active' | 'blocked' | 'deleted';
}

interface UserDocLean {
  _id: Types.ObjectId;
  username: string;
  displayName?: string | null;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
  isBlocked?: boolean;
  blockedAt?: Date | null;
  blockedReason?: string | null;
  deletedAt?: Date | null;
}

@Injectable()
export class AdminUsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @Optional() private readonly sessions?: SessionRevocationService,
  ) {}

  async list(args: ListArgs): Promise<AdminUsersResponse> {
    if (args.role !== undefined && typeof args.role !== 'string') {
      throw new BadRequestException({ code: 'INVALID_ROLE' });
    }
    if (args.q !== undefined && typeof args.q !== 'string') {
      throw new BadRequestException({ code: 'INVALID_QUERY' });
    }
    if (args.status !== undefined && typeof args.status !== 'string') {
      throw new BadRequestException({ code: 'INVALID_STATUS' });
    }
    const page = args.page ?? 1;
    const pageSize = args.pageSize ?? 50;
    const filter: Record<string, unknown> = {};
    if (args.role) filter.role = args.role;
    if (args.q && args.q.trim()) {
      const escaped = escapeRegExp(args.q.trim());
      filter.$or = [
        { username: { $regex: escaped, $options: 'i' } },
        { displayName: { $regex: escaped, $options: 'i' } },
      ];
    }

    if (args.status === 'blocked') {
      filter.isBlocked = true;
      filter.deletedAt = null;
    } else if (args.status === 'deleted') {
      filter.deletedAt = { $ne: null };
    } else if (args.status === 'active') {
      filter.isBlocked = { $ne: true };
      filter.deletedAt = null;
    } else {
      filter.deletedAt = null;
    }

    const skip = (page - 1) * pageSize;

    const [docs, total] = await Promise.all([
      this.userModel
        .find(filter)
        .select(
          '-passwordHash -referralCode -referredBy -usernameNormalized -blockedUsers -emailEncrypted -emailBlindIndex -email',
        )
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(pageSize)
        .lean<UserDocLean[]>(),
      this.userModel.countDocuments(filter),
    ]);

    const items = docs.map((doc) => this.toAdminUserItem(doc));
    return { items, total, page, pageSize };
  }

  async updateRole(
    targetId: string,
    newRole: UserRole,
    requesterUserId: string,
  ): Promise<AdminUserItem> {
    if (!Types.ObjectId.isValid(targetId)) {
      throw new BadRequestException({ code: 'INVALID_USER_ID' });
    }

    if (targetId === requesterUserId) {
      throw new ForbiddenException({ code: 'SELF_ROLE_CHANGE_FORBIDDEN' });
    }

    const target = await this.userModel
      .findById(targetId)
      .lean<UserDocLean | null>();
    if (!target) {
      throw new NotFoundException({ code: 'USER_NOT_FOUND' });
    }

    if (target.role === newRole) {
      return this.toAdminUserItem(target);
    }

    if (newRole !== 'admin' && target.role === 'admin') {
      const otherAdminCount = await this.userModel.countDocuments({
        role: 'admin',
        _id: { $ne: target._id },
      });
      if (otherAdminCount === 0) {
        throw new ConflictException({ code: 'LAST_ADMIN_PROTECTED' });
      }
    }

    const updated = await this.userModel.findByIdAndUpdate(
      targetId,
      { $set: { role: newRole } },
      { returnDocument: 'after', lean: true },
    );
    if (!updated) {
      throw new NotFoundException({ code: 'USER_NOT_FOUND' });
    }
    return this.toAdminUserItem(updated as unknown as UserDocLean);
  }

  async block(
    targetId: string,
    requesterUserId: string,
    reason?: string,
  ): Promise<AdminUserItem> {
    if (!Types.ObjectId.isValid(targetId)) {
      throw new BadRequestException({ code: 'INVALID_USER_ID' });
    }

    if (targetId === requesterUserId) {
      throw new ForbiddenException({ code: 'CANNOT_BLOCK_SELF' });
    }

    const target = await this.userModel
      .findById(targetId)
      .lean<UserDocLean | null>();
    if (!target) {
      throw new NotFoundException({ code: 'USER_NOT_FOUND' });
    }

    if (target.isBlocked) {
      return this.toAdminUserItem(target);
    }

    if (target.role === 'admin') {
      const otherAdminCount = await this.userModel.countDocuments({
        role: 'admin',
        _id: { $ne: target._id },
        isBlocked: { $ne: true },
        deletedAt: null,
      });
      if (otherAdminCount === 0) {
        throw new ConflictException({ code: 'LAST_ADMIN_PROTECTED' });
      }
    }

    const updated = await this.userModel.findByIdAndUpdate(
      targetId,
      {
        $set: {
          isBlocked: true,
          blockedAt: new Date(),
          blockedReason: reason ?? null,
        },
      },
      { returnDocument: 'after', lean: true },
    );
    if (!updated) {
      throw new NotFoundException({ code: 'USER_NOT_FOUND' });
    }
    await this.sessions?.onAccountBlocked(targetId);
    return this.toAdminUserItem(updated as unknown as UserDocLean);
  }

  async unblock(
    targetId: string,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    requesterUserId: string,
  ): Promise<AdminUserItem> {
    if (!Types.ObjectId.isValid(targetId)) {
      throw new BadRequestException({ code: 'INVALID_USER_ID' });
    }

    const target = await this.userModel
      .findById(targetId)
      .lean<UserDocLean | null>();
    if (!target) {
      throw new NotFoundException({ code: 'USER_NOT_FOUND' });
    }

    if (!target.isBlocked) {
      return this.toAdminUserItem(target);
    }

    const updated = await this.userModel.findByIdAndUpdate(
      targetId,
      {
        $set: {
          isBlocked: false,
          blockedAt: null,
          blockedReason: null,
        },
      },
      { returnDocument: 'after', lean: true },
    );
    if (!updated) {
      throw new NotFoundException({ code: 'USER_NOT_FOUND' });
    }
    this.sessions?.onAccountUnblocked(targetId);
    return this.toAdminUserItem(updated as unknown as UserDocLean);
  }

  async softDelete(
    targetId: string,
    requesterUserId: string,
  ): Promise<AdminUserItem> {
    if (!Types.ObjectId.isValid(targetId)) {
      throw new BadRequestException({ code: 'INVALID_USER_ID' });
    }

    if (targetId === requesterUserId) {
      throw new ForbiddenException({ code: 'CANNOT_DELETE_SELF' });
    }

    const target = await this.userModel
      .findById(targetId)
      .lean<UserDocLean | null>();
    if (!target) {
      throw new NotFoundException({ code: 'USER_NOT_FOUND' });
    }

    if (target.deletedAt) {
      return this.toAdminUserItem(target);
    }

    if (target.role === 'admin') {
      const otherAdminCount = await this.userModel.countDocuments({
        role: 'admin',
        _id: { $ne: target._id },
        deletedAt: null,
      });
      if (otherAdminCount === 0) {
        throw new ConflictException({ code: 'LAST_ADMIN_PROTECTED' });
      }
    }

    const updated = await this.userModel.findByIdAndUpdate(
      targetId,
      { $set: { deletedAt: new Date() } },
      { returnDocument: 'after', lean: true },
    );
    if (!updated) {
      throw new NotFoundException({ code: 'USER_NOT_FOUND' });
    }
    await this.sessions?.onAccountBlocked(targetId);
    return this.toAdminUserItem(updated as unknown as UserDocLean);
  }

  async restore(
    targetId: string,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    requesterUserId: string,
  ): Promise<AdminUserItem> {
    if (!Types.ObjectId.isValid(targetId)) {
      throw new BadRequestException({ code: 'INVALID_USER_ID' });
    }

    const target = await this.userModel
      .findById(targetId)
      .lean<UserDocLean | null>();
    if (!target) {
      throw new NotFoundException({ code: 'USER_NOT_FOUND' });
    }

    if (!target.deletedAt) {
      return this.toAdminUserItem(target);
    }

    const updated = await this.userModel.findByIdAndUpdate(
      targetId,
      { $set: { deletedAt: null } },
      { returnDocument: 'after', lean: true },
    );
    if (!updated) {
      throw new NotFoundException({ code: 'USER_NOT_FOUND' });
    }
    return this.toAdminUserItem(updated as unknown as UserDocLean);
  }

  async bulkDelete(
    userIds: string[],
    requesterUserId: string,
  ): Promise<{ deleted: number; skipped: string[] }> {
    const validIds = userIds.filter((id) => Types.ObjectId.isValid(id));
    if (validIds.length === 0) {
      return { deleted: 0, skipped: userIds };
    }

    const targets = await this.userModel
      .find({ _id: { $in: validIds } })
      .lean<UserDocLean[]>();

    const targetMap = new Map(targets.map((t) => [t._id.toString(), t]));
    const deletable: string[] = [];
    const skipped: string[] = [];

    for (const id of validIds) {
      const target = targetMap.get(id);
      if (!target || target.deletedAt) {
        skipped.push(id);
        continue;
      }
      if (target._id.toString() === requesterUserId) {
        skipped.push(id);
        continue;
      }
      if (target.role === 'admin') {
        skipped.push(id);
        continue;
      }
      deletable.push(id);
    }

    if (deletable.length > 0) {
      await this.userModel.updateMany(
        { _id: { $in: deletable } },
        { $set: { deletedAt: new Date() } },
      );
    }

    return { deleted: deletable.length, skipped };
  }

  private toAdminUserItem(doc: UserDocLean): AdminUserItem {
    return {
      id: doc._id.toString(),
      username: doc.username,
      displayName: doc.displayName ?? null,
      role: doc.role,
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
      isBlocked: doc.isBlocked ?? false,
      blockedAt: doc.blockedAt?.toISOString() ?? null,
      blockedReason: doc.blockedReason ?? null,
      deletedAt: doc.deletedAt?.toISOString() ?? null,
    };
  }
}
