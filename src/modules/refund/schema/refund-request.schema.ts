import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type RefundRequestDocument = RefundRequest & Document;

@Schema({ timestamps: true })
export class RefundRequest {
  @Prop({ type: Types.ObjectId, ref: 'CustomInvoice', required: true })
  invoiceId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  requesterId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  shopId: Types.ObjectId;

  @Prop({ type: String, required: true })
  reason: string;

  @Prop({ type: String, required: true })
  description: string;

  @Prop({ type: [String], required: true })
  images: string[];

  @Prop({ type: String, required: true })
  preferredResolution: string;
}

export const RefundRequestSchema = SchemaFactory.createForClass(RefundRequest);
