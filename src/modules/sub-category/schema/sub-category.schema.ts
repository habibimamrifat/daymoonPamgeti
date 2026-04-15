import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class SubCategory extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ type: Types.ObjectId, ref: 'Category', required: true })
  categoryId: Types.ObjectId;

  @Prop({ type: String, required: true })
  image: string;
}

export const SubCategorySchema = SchemaFactory.createForClass(SubCategory);
export type SubCategoryDocument = SubCategory & Document;
