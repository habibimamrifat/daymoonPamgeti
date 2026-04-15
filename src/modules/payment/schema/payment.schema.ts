import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PaymentDocument = Payment & Document;

@Schema({ timestamps: true })
export class Payment {
  @Prop({ type: Types.ObjectId, required: true, ref: 'Order' })
  orderId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, ref: 'User' })
  buyerId: Types.ObjectId;

  @Prop({ required: true })
  amount: number;

  @Prop({ default: 'pending' })
  status: 'pending' | 'completed' | 'refunded' | 'failed';

  @Prop({ required: true })
  method: string;

  @Prop({ required: true })
  transactionId: string;

  @Prop({ type: String })
  refundId: string;

  @Prop({ type: Number })
  refundAmount: number;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
