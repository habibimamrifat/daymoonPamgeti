import {
  Body,
  Controller,
  Delete,
  Get,
  Post,
  UseGuards,
  Request,
  Param,
  Patch,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../../common/guard/roles.guard';
import { Roles } from '../../common/decorator/roles.decorator';
import { Role } from '../user/schemas/user.schema';
import { AuthUser } from '../auth/jwt.strategy';
import { UpdateCartDto } from './dto/update-cart.dto';

@Controller('cart')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  // Add item to cart (Buyer only)
  @Post('add-to-cart')
  @Roles(Role.Buyer)
  addToCart(@Request() req: { user: AuthUser }, @Body() dto: AddToCartDto) {
    return this.cartService.addToCart(req.user.userId, dto);
  }

  // Remove a variant from cart (Buyer only)
  @Delete('remove/:variantId')
  @Roles(Role.Buyer)
  removeFromCart(
    @Request() req: { user: AuthUser },
    @Param('variantId') variantId: string,
  ) {
    return this.cartService.removeFromCart(req.user.userId, variantId);
  }

  // Get my cart (Buyer only)
  @Get('my-cart')
  @Roles(Role.Buyer)
  getCart(@Request() req: { user: AuthUser }) {
    return this.cartService.getCart(req.user.userId);
  }

  @Patch('update/:variantId')
  @Roles(Role.Buyer)
  updateCart(
    @Request() req: { user: AuthUser },
    @Param('variantId') variantId: string,
    @Body() dto: UpdateCartDto,
  ) {
    return this.cartService.updateCartQuantity(
      req.user.userId,
      variantId,
      dto.quantity,
    );
  }

  // Clear my cart (Buyer only)
  @Delete('clear-cart')
  @Roles(Role.Buyer)
  clearCart(@Request() req: { user: AuthUser }) {
    return this.cartService.clearCart(req.user.userId);
  }
}
