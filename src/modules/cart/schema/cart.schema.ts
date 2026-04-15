import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Cart extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop([
    {
      productId: { type: Types.ObjectId, ref: 'Product', required: true },
      variantId: { type: Types.ObjectId, ref: 'Variant', required: true },
      quantity: { type: Number, default: 1 },
      priceAtAddition: { type: Number, required: true },
    },
  ])
  items: {
    productId: Types.ObjectId;
    variantId: Types.ObjectId;
    quantity: number;
    priceAtAddition: number;
  }[];
}

export const CartSchema = SchemaFactory.createForClass(Cart);
