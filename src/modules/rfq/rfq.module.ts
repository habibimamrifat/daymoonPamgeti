import { Module } from '@nestjs/common';
import { RfqController } from './rfq.controller';
import { RfqService } from './rfq.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Rfq, RfqSchema } from './schema/create-rfq.schema';
import { EachCoatRfq, EachCoatRfqSchema } from './schema/each-coat.schema';
import { Category, CategorySchema } from '../category/schema/category.schema';
import {
  SubCategory,
  SubCategorySchema,
} from '../sub-category/schema/sub-category.schema';
import { Product, ProductSchema } from '../product/schema/product.schema';
import { User, UserSchema } from '../user/schemas/user.schema';
import { Shop, ShopSchema } from '../user/schemas/shop.schema';
import { Order, OrderSchema } from '../order/schema/order.schema';
import { CloudinaryModule } from 'src/utils/cloudinary/cloudinary.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Rfq.name, schema: RfqSchema },
      { name: EachCoatRfq.name, schema: EachCoatRfqSchema },
      { name: Category.name, schema: CategorySchema }, // ✅ Register Category schema here
      { name: SubCategory.name, schema: SubCategorySchema }, // ✅ Register Category schema here
      { name: Product.name, schema: ProductSchema }, // ✅ Register Category schema here
      { name: User.name, schema: UserSchema }, // ✅ Register Category schema here
      { name: Shop.name, schema: ShopSchema }, // ✅ Register Category schema here
      { name: Order.name, schema: OrderSchema }, // ✅ Register Category schema here
    ]),
    CloudinaryModule,
  ],
  controllers: [RfqController],
  providers: [RfqService],
})
export class RfqModule {}
