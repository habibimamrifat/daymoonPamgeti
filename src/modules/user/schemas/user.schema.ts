import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum Role {
  Admin = 'Admin',
  Buyer = 'Buyer',
  Seller = 'Seller',
}

export enum UserStatus {
  Active = 'Active',
  DELETED = 'Deleted',
  SUSPENDED = 'Suspended',
  BLOCKED = 'Blocked',
  DEACTIVATED = 'Deactivated',
}

export const RolesArray = Object.values(Role);

@Schema({ timestamps: true })
export class User extends Document {
  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop()
  fullName: string;

  @Prop({ type: String, enum: RolesArray, default: Role.Buyer })
  role?: Role;

  @Prop({ type: String, enum: UserStatus, default: UserStatus.Active })
  userStatus?: UserStatus;

  @Prop({ type: String, default: '' })
  phone: string;

  @Prop({ type: String, default: '' })
  companyName: string;

  @Prop()
  resetPasswordOtp?: string;

  @Prop()
  resetPasswordOtpExpires?: Date;

  @Prop({ type: Boolean, default: false })
  isShopCreated: boolean;

  @Prop({ type: Types.ObjectId, ref: 'Shop' })
  shopId?: Types.ObjectId;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;

  @Prop({ type: Boolean, default: false })
  isBlocked: boolean;

  @Prop({ type: Boolean, default: false })
  isSuspended: boolean;

  @Prop({ type: [String], ref: 'Policy' })
  reasons: Types.ObjectId[];

  @Prop({ type: Date })
  suspensionExpiresAt?: Date;

  @Prop({ type: String, enum: RolesArray })
  deactivatedBy?: Role;
}

export const UserSchema = SchemaFactory.createForClass(User);
export type UserDocument = User & Document;

UserSchema.virtual('profile', {
  ref: 'Profile', // Model name
  localField: '_id', // User._id
  foreignField: 'userId', // Profile.userId
  justOne: true,
});

UserSchema.virtual('shop', {
  ref: 'Shop', // Model name
  localField: '_id',
  foreignField: 'userId',
  justOne: true,
});

UserSchema.set('toObject', { virtuals: true });
UserSchema.set('toJSON', { virtuals: true });
