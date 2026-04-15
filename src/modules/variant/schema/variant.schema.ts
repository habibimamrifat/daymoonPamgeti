import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Variant extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
  productId: Types.ObjectId;

  @Prop({ type: String, required: true })
  variantName: string;

  @Prop({ required: false })
  pricePerUnit?: number;

  @Prop({ required: false })
  oldPrice?: number;

  @Prop({ default: [] })
  priceTiers: [{ minQty: number; maxQty: number; price: number }];

  @Prop({ default: 1 })
  minimumOrderQuantity: number;

  @Prop({ required: true })
  images: string[];

  @Prop({ default: [] })
  customizable: [{ key: string; value: string }];

  @Prop({ default: [] })
  attributes: [{ key: string; value: string }];

  @Prop({ default: [] })
  keyFeatures: [{ key: string; value: string }];

  @Prop({ default: [] })
  additionalFeatures: [{ key: string; value: string }];

  @Prop({ default: 0 })
  totalQuantity: number;

  @Prop({required: false})
  originalPrice?: number;

  @Prop()
  samplePrice: number;

  @Prop({ type: Number, required: true })
  leadTime: number; // in days

  //Dimensions (L × W × H)
  @Prop({ type: Object, required: true })
  dimensions: { length: number; width: number; height: number };

  // Weight
  @Prop({ type: Number, required: true })
  weight: number; // in kg

  @Prop({ required: true })
  material: string;

  @Prop()
  texture: string;
}

export const VariantSchema = SchemaFactory.createForClass(Variant);
