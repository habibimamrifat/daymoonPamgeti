import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Wishlist extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop([
    {
      productId: { type: Types.ObjectId, ref: 'Product', required: true },
      variantId: { type: Types.ObjectId, ref: 'Variant' },
    },
  ])
  items: {
    productId: Types.ObjectId;
    variantId?: Types.ObjectId;
  }[];
}

export const WishlistSchema = SchemaFactory.createForClass(Wishlist);
