import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import { Product, ProductSchema } from './schema/product.schema';
import { CloudinaryModule } from 'src/utils/cloudinary/cloudinary.module';
import { Category, CategorySchema } from '../category/schema/category.schema';
import {
  SubCategory,
  SubCategorySchema,
} from '../sub-category/schema/sub-category.schema';
import { JwtModule } from '@nestjs/jwt';
import { Wishlist, WishlistSchema } from '../wishlist/schema/wishlist.schema';
import { ViewModule } from '../view/view.module';
import { View, ViewSchema } from '../view/schema/view.schema';
import { Order, OrderSchema } from '../order/schema/order.schema';
import { User, UserSchema } from '../user/schemas/user.schema';

@Module({
  imports: [
    JwtModule,
    MongooseModule.forFeature([{ name: Product.name, schema: ProductSchema }]),
    MongooseModule.forFeature([
      { name: Category.name, schema: CategorySchema },
    ]),
    MongooseModule.forFeature([
      { name: SubCategory.name, schema: SubCategorySchema },
    ]),
    MongooseModule.forFeature([
      { name: Wishlist.name, schema: WishlistSchema },
    ]),
    MongooseModule.forFeature([
      { name: Order.name, schema: OrderSchema },
    ]),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
    ]),
    MongooseModule.forFeature([{ name: View.name, schema: ViewSchema }]),
    CloudinaryModule,
    ViewModule,
  ],
  controllers: [ProductController],
  providers: [ProductService],
  exports: [MongooseModule, ProductService],
})
export class ProductModule {}
