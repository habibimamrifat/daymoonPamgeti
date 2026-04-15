import {
  Controller,
  Get,
  Param,
  Post,
  Delete,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ShopService } from './shop.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Shop } from '../user/schemas/shop.schema';
import { AuthUser } from '../auth/jwt.strategy';
import { Roles } from 'src/common/decorator/roles.decorator';
import { Role } from '../user/schemas/user.schema';
import { RolesGuard } from 'src/common/guard/roles.guard';

@Controller('shops')
export class ShopController {
  constructor(private readonly shopService: ShopService) {}

  // Get all seller shops
  @Get('all-shops')
  async getAllSellerShops(): Promise<Shop[]> {
    return this.shopService.getAllSellerShops();
  }

  @Get('shop/:shopId')
  async getSingleShop(@Param('shopId') shopId: string) {
    return this.shopService.getSingleShop(shopId);
  }

  // Add shop to favorites (Buyer only)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Post('favorite/:shopId')
  @Roles(Role.Buyer)
  async addFavorite(
    @Request() req: { user: AuthUser },
    @Param('shopId') shopId: string,
  ) {
    return await this.shopService.addFavoriteShop(req.user.userId, shopId);
  }

  // Remove shop from favorites (Buyer only)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Delete('favorite/:shopId')
  @Roles(Role.Buyer)
  async removeFavorite(
    @Request() req: { user: AuthUser },
    @Param('shopId') shopId: string,
  ) {
    return await this.shopService.removeFavoriteShop(req.user.userId, shopId);
  }

  // Get my favorite shops (Buyer only)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get('favorite/me')
  @Roles(Role.Buyer)
  async getMyFavorites(@Request() req: { user: AuthUser }) {
    return await this.shopService.getFavoriteShops(req.user.userId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get('dashboard/:shopId')
  @Roles(Role.Seller)
  async getShopDashboard(@Param('shopId') shopId: string) {
    return this.shopService.getShopDashboard(shopId);
  }
}
