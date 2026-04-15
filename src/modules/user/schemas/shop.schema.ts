import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Shop extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: false, default: 0 })
  avgRating?: number;

  @Prop({ required: false, default: 0 })
  totalRatings?: number;

  @Prop({ default: [], ref: 'ShopReview' })
  ratingIds?: Types.ObjectId[];

  // Business details
  @Prop({ required: true })
  businessName: string;

  @Prop()
  businessType?: string;

  @Prop()
  businessDesc?: string;

  // Structured Business Address (per client feedback)
  @Prop({
    type: {
      country: { type: String, required: true },
      state: { type: String },
      city: { type: String },
      streetLine1: { type: String },
      streetLine2: { type: String },
      postalCode: { type: String },
    },
    required: true,
  })
  businessAddress: {
    country: string;
    state?: string;
    city?: string;
    streetLine1?: string;
    streetLine2?: string;
    postalCode?: string;
  };

  @Prop()
  phoneNumber?: string;

  // Store details
  @Prop()
  storeLogo?: string;

  @Prop()
  storeBanner?: string;

  @Prop()
  storeDesc?: string;

  @Prop({ type: [String], default: [] })
  socialMediaLinks?: string[];

  @Prop({ type: [String], default: [] })
  productCategory?: string[];

  @Prop()
  productShipping?: string;

  // Refund/return policy
  @Prop({
    type: [
      {
        minimumDays: Number,
        reductionPercentage: Number,
        appliedOnProducts: [String],
        _id: false,
      },
    ],
    default: [],
  })
  refund_policy?: Array<{
    minimumDays?: number;
    reductionPercentage?: number;
    appliedOnProducts?: string[];
  }>;

  // Payment setup
  @Prop()
  paymentMethod?: string;

  @Prop()
  accountHolderName?: string;

  @Prop()
  accountNumber?: string;

  @Prop()
  stripeAccountId?: string;

  @Prop()
  taxId?: string;

  @Prop({ default: false })
  acceptPrivacyPolicy: boolean;
}

export const ShopSchema = SchemaFactory.createForClass(Shop);
