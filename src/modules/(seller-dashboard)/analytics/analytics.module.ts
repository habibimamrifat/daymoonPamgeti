import { Module } from '@nestjs/common';
import { DashboardService } from '../dashboard/dashboard.service';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Shop, ShopSchema } from 'src/modules/user/schemas/shop.schema';
import { Order, OrderSchema } from 'src/modules/order/schema/order.schema';
import {
  Product,
  ProductSchema,
} from 'src/modules/product/schema/product.schema';
import { User, UserSchema } from 'src/modules/user/schemas/user.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Shop.name, schema: ShopSchema },
      { name: Order.name, schema: OrderSchema },
      { name: Product.name, schema: ProductSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [AnalyticsController],
  providers: [DashboardService, AnalyticsService],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
