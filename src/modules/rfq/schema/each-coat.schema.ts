import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type EachCoatRfqDocument = EachCoatRfq & Document;

@Schema({ timestamps: true })
export class EachCoatRfq {
  @Prop({ type: Types.ObjectId, ref: 'Rfq', required: true })
  rfqId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Shop', required: true })
  shopId: Types.ObjectId;

  //remove renge from here. only fix price in between rfq Quote price

  // @Prop({ type: Number, required: true, min: 0 })
  // minPrice: number;

  @Prop({ type: Number, required: true, min: 0 })
  maxPrice: number;

  @Prop({ type: Number, required: false, min: 0 })
  totalPrice?: number;

  @Prop({ type: Number, required: true, min: 0 })
  quantity: number;

  @Prop({ type: String, required: true })
  detail: string;

  @Prop({ type: Boolean, default: false })
  isAccepted: boolean;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const EachCoatRfqSchema = SchemaFactory.createForClass(EachCoatRfq);
