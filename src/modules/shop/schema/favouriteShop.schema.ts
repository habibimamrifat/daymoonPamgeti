import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class FavoriteShop extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Shop' }], default: [] })
  items: Types.ObjectId[];
}

export const FavoriteShopSchema = SchemaFactory.createForClass(FavoriteShop);
