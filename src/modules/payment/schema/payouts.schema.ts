import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema({ timestamps: true })
export class Payout {
  @Prop({ type: Types.ObjectId, ref: 'Shop', required: true })
  shopId: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'Payment',
    required: true,
  })
  paymentId: Types.ObjectId;

  @Prop({ required: true })
  amount: number;

  @Prop({ enum: ['pending', 'paid'], default: 'pending' })
  status: string;

  @Prop()
  releasedAt: Date;

  @Prop()
  transactionId: string;
}

export const PayoutSchema = SchemaFactory.createForClass(Payout);
