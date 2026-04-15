import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Review } from 'src/modules/review/schema/review.schema';

@Schema({ timestamps: true })
export class Product extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Category', required: true })
  categoryId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'SubCategory', required: true })
  subCategoryId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) // 👈 seller id from JWT
  sellerId: Types.ObjectId;

  @Prop({ type: String, required: true })
  name: string;

  @Prop({ default: [] })
  tags: string[];

  @Prop()
  description: string;

  @Prop({ required: true })
  images: string[];

  @Prop({ default: [], ref: 'Variant' })
  variantIds: Types.ObjectId[];

  @Prop({ default: [], ref: 'Review' })
  reviewIds: Types.ObjectId[];

  @Prop({ type: Types.ObjectId, ref: 'View' })
  views: Types.ObjectId;

  @Prop({ required: true })
  origin: string;

  @Prop({ required: true })
  sku: string;

  @Prop({ required: true })
  keyFeatures: { key: string; value: string }[];

  @Prop({ type: [String], default: [] })
  certifications: string[];

  @Prop({ default: [] })
  documents: string[];

  // Sustainability info
  @Prop({ type: [String] })
  sustainabilityInfo: string[];

  // Warranty
  @Prop({ type: String })
  warranty: string;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
export type ProductDocument = Product & Document;

// Virtual for reviews
ProductSchema.virtual('reviews', {
  ref: Review.name,
  localField: '_id',
  foreignField: 'productId',
});

// Ensure virtuals are included when converting to JSON
ProductSchema.set('toObject', { virtuals: true });
ProductSchema.set('toJSON', { virtuals: true });
