/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ReviewShopDocument = ShopReview & Document;

@Schema({ timestamps: true })
export class ShopReview {
  @Prop({ type: Types.ObjectId, ref: 'Shop', required: true })
  shopId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  reviewerId: Types.ObjectId;

  @Prop({ type: Number, required: true, min: 1, max: 5 })
  rating: number;

  @Prop({ type: String })
  comment?: string;
}

export const ShopReviewSchema = SchemaFactory.createForClass(ShopReview);

ShopReviewSchema.post('save', async function (doc) {
  const shopModel = this.model('Shop');
  const reviewModel = this.model('ShopReview');
  const shopId = doc.shopId;

  // Aggregate to calculate avgRating and totalRatings
  const result = await reviewModel.aggregate([
    { $match: { shopId: shopId } },
    {
      $group: {
        _id: '$shopId',
        avgRating: { $avg: '$rating' },
        totalRatings: { $sum: 1 },
      },
    },
  ]);

  if (result.length > 0) {
    const { avgRating, totalRatings } = result[0];
    await shopModel.findByIdAndUpdate(shopId, { avgRating, totalRatings });
  } else {
    await shopModel.findByIdAndUpdate(shopId, {
      avgRating: 0,
      totalRatings: 0,
    });
  }
});
