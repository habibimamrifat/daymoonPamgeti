import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class View extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Product', required: true, unique: true })
  product: Types.ObjectId;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }] })
  uniqueViews: Types.ObjectId[];

  @Prop({ type: Number, required: true })
  totalViews: number;

  @Prop({
    type: [
      {
        user: { type: Types.ObjectId, ref: 'User' },
        ip: String,
        userAgent: String,
        viewedAt: { type: Date, default: Date.now },
      },
    ],
  })
  viewDetails: Record<string, any>[];
}

export const ViewSchema = SchemaFactory.createForClass(View);
