import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type OrderDocument = Order & Document;

export interface ShippingAddress {
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
}

export interface ContactInfo {
  name: string;
  phone: string;
  email: string;
}

export interface ShippingDetails {
  address: ShippingAddress;
  contact: ContactInfo;
  shippingMethod?: 'STANDARD' | 'EXPRESS' | 'SELF_SHIPPING';
  shippingCost?: number;
}

export type OrderStatus =
  | 'pending'
  | 'placed'
  | 'processing'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'completed'
  | 'cancelled';

@Schema({ timestamps: true })
export class Order {
  @Prop({ type: Types.ObjectId, required: true, ref: 'User' })
  buyerId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  shopId: Types.ObjectId; // user id of the shop/seller

  @Prop({
    type: [
      {
        productId: { type: Types.ObjectId, ref: 'Product', required: false },
        variantId: { type: Types.ObjectId, ref: 'Variant', required: false },
        quantity: { type: Number, required: false },
        unitPrice: { type: Number, required: false },
        totalPrice: { type: Number, required: false },
        images: { type: [String] },
      },
    ],
    required: true,
  })
  products: {
    productId?: Types.ObjectId;
    variantId?: Types.ObjectId;
    quantity?: number;
    unitPrice?: number;
    totalPrice?: number;
    images?: string[];
  }[];

  @Prop({ type: Types.ObjectId, required: false, ref: 'Cart' })
  cartId?: Types.ObjectId;

  @Prop({
    type: [Types.ObjectId],
    ref: 'Payment',
    default: [],
    required: false,
  })
  paymentId?: Types.ObjectId[];

  @Prop({ required: false })
  subTotal?: number;

  @Prop({ required: false })
  platformFee?: number;

  @Prop({ required: true })
  totalAmount: number;

  @Prop()
  discountedAmount?: number;

  @Prop({ default: 0, required: false })
  paidAmount: number;

  @Prop({ required: false })
  remainingAmount: number;

  @Prop({ type: Boolean, default: false })
  isRFQ?: boolean;

  @Prop({ required: false, type: Object })
  shippingDetails?: ShippingDetails;

  @Prop({
    type: String,
    enum: [
      'pending',
      'placed',
      'processing',
      'shipped',
      'out_for_delivery',
      'delivered',
      'completed',
      'cancelled',
    ],
    default: 'pending',
  })
  status: OrderStatus;

  @Prop({ default: false })
  isReview: boolean;

  // @Prop({ type: Types.ObjectId, ref: 'Shipment' })
  // shipmentId?: Types.ObjectId;
  @Prop({ type: Date })
  createdAt?: Date;

  @Prop({ type: Date })
  updatedAt?: Date;

  @Prop({ type: Types.ObjectId, ref: 'CustomInvoice', default: [] })
  customInvoiceIds: Types.ObjectId[];
}

export const OrderSchema = SchemaFactory.createForClass(Order);
