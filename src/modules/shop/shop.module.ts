import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ShopService } from './shop.service';
import { ShopController } from './shop.controller';
import { User, UserSchema } from '../user/schemas/user.schema';
import { Shop, ShopSchema } from '../user/schemas/shop.schema';
import {
  FavoriteShop,
  FavoriteShopSchema,
} from './schema/favouriteShop.schema';
import { Order, OrderSchema } from '../order/schema/order.schema';
import { OrderModule } from '../order/order.module';
import { ProductModule } from '../product/product.module';
import { Product, ProductSchema } from '../product/schema/product.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Shop.name, schema: ShopSchema },
      { name: User.name, schema: UserSchema },
      { name: Order.name, schema: OrderSchema },
      { name: FavoriteShop.name, schema: FavoriteShopSchema },
      { name: Product.name, schema: ProductSchema },
    ]),
    OrderModule,
    ProductModule,
  ],
  controllers: [ShopController],
  providers: [ShopService],
  exports: [ShopService],
})
export class ShopModule {}
