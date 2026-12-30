import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { GemPackage, GemPackageDocument } from '../schemas/gem-package.schema';
import {
  GemPurchase,
  GemPurchaseDocument,
} from '../schemas/gem-purchase.schema';
import type {
  GemPackageAdmin,
  GemPackagePublic,
} from '../interfaces/gem-package.interface';
import type { CreateGemPackageDto } from '../dto/create-gem-package.dto';
import type { UpdateGemPackageDto } from '../dto/update-gem-package.dto';

interface GemPackageLean {
  _id: Types.ObjectId;
  name: string;
  gems: number;
  bonusGems: number;
  /** Stored in cents. */
  priceUsd: number;
  displayOrder: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class GemPackagesService {
  constructor(
    @InjectModel(GemPackage.name)
    private readonly model: Model<GemPackageDocument>,
    @InjectModel(GemPurchase.name)
    private readonly purchaseModel: Model<GemPurchaseDocument>,
  ) {}

  async listActive(): Promise<GemPackagePublic[]> {
    const docs = await this.model
      .find({ active: true })
      .sort({ displayOrder: 1, _id: 1 })
      .lean<GemPackageLean[]>();
    return docs.map((d) => this.toPublicView(d));
  }

  async listAllForAdmin(): Promise<GemPackageAdmin[]> {
    const docs = await this.model
      .find()
      .sort({ displayOrder: 1, _id: 1 })
      .lean<GemPackageLean[]>();
    return docs.map((d) => this.toAdminView(d));
  }

  async create(dto: CreateGemPackageDto): Promise<GemPackageAdmin> {
    const doc = await this.model.create({
      name: dto.name,
      gems: dto.gems,
      bonusGems: dto.bonusGems ?? 0,
      priceUsd: dto.priceUsdCents,
      displayOrder: dto.displayOrder ?? 0,
      active: dto.active ?? true,
    });
    // toObject() drops Mongoose internals; cast via unknown is intentional here
    return this.toAdminView(doc.toObject() as unknown as GemPackageLean);
  }

  async update(id: string, dto: UpdateGemPackageDto): Promise<GemPackageAdmin> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid package id');
    }
    const updatePayload: Partial<GemPackageLean> = {};
    // Coerce to plain scalars so a crafted object can never reach the update
    // document as a query operator (NoSQL injection).
    if (dto.name !== undefined) updatePayload.name = String(dto.name);
    if (dto.gems !== undefined) updatePayload.gems = Number(dto.gems);
    if (dto.bonusGems !== undefined) {
      updatePayload.bonusGems = Number(dto.bonusGems);
    }
    if (dto.priceUsdCents !== undefined) {
      updatePayload.priceUsd = Number(dto.priceUsdCents);
    }
    if (dto.displayOrder !== undefined) {
      updatePayload.displayOrder = Number(dto.displayOrder);
    }
    if (dto.active !== undefined) updatePayload.active = Boolean(dto.active);

    const doc = await this.model
      .findByIdAndUpdate(new Types.ObjectId(id), updatePayload, {
        returnDocument: 'after',
      })
      .lean<GemPackageLean | null>();
    if (!doc) throw new NotFoundException('gems.packageNotFound');
    return this.toAdminView(doc);
  }

  async delete(id: string): Promise<void> {
    const pending = await this.purchaseModel.exists({
      packageId: new Types.ObjectId(id),
      status: 'pending',
    });
    if (pending)
      throw new BadRequestException('gems.packageHasPendingPurchases');

    const result = await this.model.deleteOne({ _id: new Types.ObjectId(id) });
    if (result.deletedCount === 0)
      throw new NotFoundException('gems.packageNotFound');
  }

  private toPublicView(d: GemPackageLean): GemPackagePublic {
    return {
      id: d._id.toString(),
      name: d.name,
      gems: d.gems,
      bonusGems: d.bonusGems,
      priceUsdCents: d.priceUsd,
      displayOrder: d.displayOrder,
    };
  }

  private toAdminView(d: GemPackageLean): GemPackageAdmin {
    return {
      ...this.toPublicView(d),
      active: d.active,
      createdAt: d.createdAt.toISOString(),
      updatedAt: d.updatedAt.toISOString(),
    };
  }
}
