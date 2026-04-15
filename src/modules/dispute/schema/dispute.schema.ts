import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum DisputeStatus {
  Open = 'Open',
  Closed = 'Closed',
}

@Schema({ timestamps: true })
export class Dispute extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  complainedBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  complainedAgainst: Types.ObjectId;

  @Prop({ type: [Types.ObjectId], ref: 'Policy', required: true })
  reason: Types.ObjectId[];

  @Prop({ type: String, enum: DisputeStatus, default: DisputeStatus.Open })
  status: DisputeStatus;

  @Prop({
    type: {
      image: { type: [String] },
      description: { type: String, required: true },
    },
    required: true,
  })
  evidence: {
    image?: string[];
    description: string;
  };
}

export const DisputeSchema = SchemaFactory.createForClass(Dispute);
