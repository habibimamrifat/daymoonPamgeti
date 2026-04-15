import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { IsOptional } from 'class-validator';
import { Document } from 'mongoose';

export type MessageDocument = Message & Document;

@Schema({ timestamps: true })
export class Message {
  @Prop({ required: true })
  from: string;

  @Prop({ required: true })
  to: string;

  @Prop({ required: false })
  @IsOptional()
  text: string;

  @Prop({ type: String, required: false })
  @IsOptional()
  type: string;
}

export const MessageSchema = SchemaFactory.createForClass(Message);
