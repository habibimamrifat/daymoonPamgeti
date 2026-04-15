import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Order, OrderSchema } from 'src/modules/order/schema/order.schema';
import { Shop, ShopSchema } from 'src/modules/user/schemas/shop.schema';
import { OrderService } from 'src/modules/order/order.service';
import {
  Product,
  ProductSchema,
} from 'src/modules/product/schema/product.schema';
import {
  FavoriteShop,
  FavoriteShopSchema,
} from 'src/modules/shop/schema/favouriteShop.schema';
import { User, UserSchema } from 'src/modules/user/schemas/user.schema';
import {
  Variant,
  VariantSchema,
} from 'src/modules/variant/schema/variant.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Product.name, schema: ProductSchema },
      { name: Shop.name, schema: ShopSchema },
      { name: Order.name, schema: OrderSchema },
      { name: User.name, schema: UserSchema },
      { name: FavoriteShop.name, schema: FavoriteShopSchema },
      { name: Variant.name, schema: VariantSchema },
    ]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService, OrderService],
  exports: [DashboardService],
})
export class DashboardModule {}
