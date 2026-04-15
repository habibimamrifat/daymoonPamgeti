import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ShippingMethod = 'STANDARD' | 'EXPRESS' | 'SELF_SHIPPING';

@Schema({ timestamps: true })
export class CustomInvoice {
  @Prop({ type: Types.ObjectId, required: true, ref: 'Order' })
  orderId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, ref: 'User' })
  buyerId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, ref: 'User' })
  shopOwnerId: Types.ObjectId;

  @Prop({ type: String, enum: ['STANDARD', 'EXPRESS', 'SELF_SHIPPING'] })
  shippingMethod?: ShippingMethod;

  @Prop({ type: Number, required: true, min: 0 })
  amount: number;

  @Prop({ type: Number })
  shippingFee?: number;

  @Prop({ type: Number })
  platformFee?: number;

  @Prop({ type: Number, required: true, min: 0 })
  remainingAmount: number;

  @Prop({ type: Number, required: true })
  totalAmount: number;

  @Prop({
    type: Types.ObjectId,
    ref: 'Payment',
    default: null,
    required: false,
  })
  paymentId?: Types.ObjectId;

  @Prop({
    type: String,
    required: true,
    enum: ['pending', 'paid', 'cancelled', 'refunded'],
    default: 'pending',
  })
  status: 'pending' | 'paid' | 'cancelled' | 'refunded';

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;

  @Prop({ type: Boolean, default: false })
  isRefunded: boolean;

  @Prop({ type: String })
  refundId: string;

  @Prop({ type: Number })
  refundAmount: number;

  @Prop({ type: Date })
  refundDate: Date;

  @Prop({ type: String })
  refundReason: string;
}

// Define Mongoose Document type
export type CustomInvoiceDocument = CustomInvoice & Document;

// Export schema
export const CustomInvoiceSchema = SchemaFactory.createForClass(CustomInvoice);
