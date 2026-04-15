import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { AddToWishlistDto } from './dto/add-to-wishlist.dto';
import { AuthUser } from 'src/modules/auth/jwt.strategy';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from 'src/common/guard/roles.guard';
import { Roles } from 'src/common/decorator/roles.decorator';
import { Role } from '../user/schemas/user.schema';

@Controller('wishlist')
@UseGuards(JwtAuthGuard, RolesGuard)
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Post('add-to-wishlist')
  @Roles(Role.Buyer)
  addToWishlist(@Body() dto: AddToWishlistDto, @Req() req: { user: AuthUser }) {
    if (!req?.user) {
      throw new UnauthorizedException('User not found in request');
    }
    return this.wishlistService.addToWishlist(req.user.userId, dto);
  }

  @Delete('remove/:productId')
  @Roles(Role.Buyer)
  removeFromWishlist(
    @Param('productId') productId: string,
    @Query('variantId') variantId: string | undefined,
    @Req() req: { user: AuthUser },
  ) {
    return this.wishlistService.removeFromWishlist(
      req.user.userId,
      productId,
      variantId,
    );
  }

  @Get('my-wishlist')
  @Roles(Role.Buyer)
  getWishlist(@Req() req: { user: AuthUser }) {
    return this.wishlistService.getWishlist(req.user.userId);
  }
}
