import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ReviewService } from './review.service';
import { ReviewController } from './review.controller';
import { Review, ReviewSchema } from './schema/review.schema';
import { ProductModule } from '../product/product.module'; // Import ProductModule
import { ShopReview, ShopReviewSchema } from './schema/shop-review.schema';
import { Shop, ShopSchema } from '../user/schemas/shop.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Review.name, schema: ReviewSchema }]),
    MongooseModule.forFeature([{ name: Shop.name, schema: ShopSchema }]),
    MongooseModule.forFeature([
      { name: ShopReview.name, schema: ShopReviewSchema },
    ]),
    ProductModule, // Add ProductModule to provide ProductModel
  ],
  controllers: [ReviewController],
  providers: [ReviewService],
  exports: [MongooseModule], // Export MongooseModule if needed by other modules
})
export class ReviewModule {}
