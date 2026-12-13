import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';
import { CatalogService } from './services/catalog.service';
import { InventoryService } from './services/inventory.service';
import { ShopService } from './services/shop.service';
import { ShopWalletService } from './services/shop-wallet.service';
import { GiftService } from './services/gift.service';
import { PurchaseItemDto } from './dto/purchase-item.dto';
import { PurchaseItemWithWalletDto } from './dto/purchase-item-wallet.dto';
import { SellItemDto } from './dto/sell-item.dto';
import { EquipItemDto } from './dto/equip-item.dto';
import { UnequipItemDto } from './dto/unequip-item.dto';
import { GiftItemDto } from './dto/gift-item.dto';
import type { AuthenticatedUser } from '../auth/jwt/jwt.strategy';
import { GeoBlockGuard } from '../common/guards/geo-block.guard';
import {
  isShopCategory,
  isShopRarity,
  type ShopCategory,
  type ShopRarity,
} from './lib/shop-types';
import { RequireAgeCapability } from '../age-policy';

interface ListCatalogQuery {
  category?: string;
  rarity?: string;
}

@Controller('shop')
export class ShopController {
  constructor(
    private readonly catalog: CatalogService,
    private readonly inventory: InventoryService,
    private readonly shop: ShopService,
    private readonly shopWallet: ShopWalletService,
    private readonly giftService: GiftService,
  ) {}

  // Public — bot-crawlable for SEO of featured cosmetics.
  @Get('catalog')
  async listCatalog(@Query() query: ListCatalogQuery) {
    const category: ShopCategory | undefined =
      query.category && isShopCategory(query.category)
        ? query.category
        : undefined;
    const rarity: ShopRarity | undefined =
      query.rarity && isShopRarity(query.rarity) ? query.rarity : undefined;
    return this.catalog.listEffective({ category, rarity });
  }

  @Get('inventory')
  @UseGuards(JwtAuthGuard)
  listInventory(@Req() req: { user: AuthenticatedUser }) {
    return this.inventory.listForUser(req.user.userId);
  }

  @Post('purchase')
  @UseGuards(JwtAuthGuard)
  purchase(
    @Req() req: { user: AuthenticatedUser },
    @Body() dto: PurchaseItemDto,
  ) {
    return this.shop.purchase(req.user.userId, dto.itemId, dto.purchaseId);
  }

  @Post('purchase-with-wallet')
  // Above UseGuards: decorators apply bottom-up, so JWT runs first.
  @RequireAgeCapability('crypto')
  @UseGuards(JwtAuthGuard, GeoBlockGuard)
  async purchaseWithWallet(
    @Req() req: { user: AuthenticatedUser },
    @Body() dto: PurchaseItemWithWalletDto,
  ) {
    return this.shopWallet.purchaseWithWallet(
      req.user.userId,
      dto.itemId,
      dto.purchaseId,
      dto.signature,
      dto.senderAddress,
    );
  }

  @Post('sell')
  @UseGuards(JwtAuthGuard)
  sell(@Req() req: { user: AuthenticatedUser }, @Body() dto: SellItemDto) {
    return this.shop.sellBack(req.user.userId, dto.purchaseId);
  }

  @Post('equip')
  @UseGuards(JwtAuthGuard)
  equip(@Req() req: { user: AuthenticatedUser }, @Body() dto: EquipItemDto) {
    return this.inventory.equip(req.user.userId, dto.itemId);
  }

  @Post('unequip')
  @UseGuards(JwtAuthGuard)
  unequip(
    @Req() req: { user: AuthenticatedUser },
    @Body() dto: UnequipItemDto,
  ) {
    return this.inventory.unequip(req.user.userId, dto.category);
  }

  @Post('gift')
  @UseGuards(JwtAuthGuard)
  gift(@Req() req: { user: AuthenticatedUser }, @Body() dto: GiftItemDto) {
    return this.giftService.gift(
      req.user.userId,
      dto.recipientId,
      dto.itemId,
      dto.message,
    );
  }
}
