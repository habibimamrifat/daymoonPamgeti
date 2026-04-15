import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type RfqDocument = Rfq & Document;

@Schema({ timestamps: true })
export class Rfq {
  @Prop({ type: Types.ObjectId, ref: 'Category', required: false })
  categoryId: Types.ObjectId;

  @Prop({ type: String, required: false, default: '' })
  categoryName?: string;

  @Prop({ type: Types.ObjectId, ref: 'SubCategory', required: false })
  subCategoryId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Product', required: false })
  productId: Types.ObjectId;

  @Prop({ type: [String] })
  images?: string[];

  @Prop({ type: Types.ObjectId, ref: 'Variant', required: false })
  variantId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  buyerId: Types.ObjectId; // ✅ auto-filled from JWT in controller

  @Prop({ type: Number, required: true, min: 1 })
  quantity: number;

  @Prop({ type: Number, required: true, min: 0 })
  minPrice: number;

  @Prop({ type: Number, required: true, min: 0 })
  maxPrice: number;

  @Prop({ type: Date, required: true })
  deliveryLastDate: Date;

  @Prop({ type: String })
  specifications?: string;

  @Prop({ type: String })
  additionalInfo?: string;

  //Quoat id mustt be stored
  @Prop({ type: Types.ObjectId, ref: 'EachCoatRfq', required: false })
  acceptedQuoteId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Shop', default: null })
  assignedShopId?: Types.ObjectId; // ✅ RFQ can be assigned to a shop later by admin or through some logic

  @Prop({ type: String, enum: ['open', 'closed'], default: 'open' })
  status: string;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'EachCoatRfq' }], default: [] })
  allCoatIds: Types.ObjectId[];

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const RfqSchema = SchemaFactory.createForClass(Rfq);
