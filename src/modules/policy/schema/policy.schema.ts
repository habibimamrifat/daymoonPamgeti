import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Role } from 'src/modules/user/schemas/user.schema';

export type PolicyDocument = Policy & Document;

@Schema({ timestamps: true })
export class Policy {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true, enum: Role, default: Role.Buyer })
  policyFor: Role;
}

export const PolicySchema = SchemaFactory.createForClass(Policy);
