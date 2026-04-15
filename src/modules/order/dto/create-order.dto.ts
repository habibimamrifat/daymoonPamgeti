import {
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  IsEnum,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Types } from 'mongoose';

export class ShippingAddressDto {
  @IsString()
  street: string;

  @IsString()
  city: string;

  @IsString()
  state: string;

  @IsString()
  country: string;

  @IsString()
  postalCode: string;
}

export class ContactInfoDto {
  @IsString()
  name: string;

  @IsString()
  phone: string;

  @IsString()
  email: string;
}

export class ShippingDetailsDto {
  @ValidateNested()
  @Type(() => ShippingAddressDto)
  address: ShippingAddressDto;

  @ValidateNested()
  @Type(() => ContactInfoDto)
  contact: ContactInfoDto;

  // @IsEnum(['standard', 'express'])
  // shippingMethod?: 'standard' | 'express';

  @IsOptional()
  @IsNumber()
  shippingCost?: number;
}

// Each product with its own quantity
export class ProductQuantityDto {
  @IsMongoId()
  productId: string;

  @IsMongoId()
  variantId: string;

  @IsOptional()
  @IsNumber()
  totalPrice?: number;

  @IsNumber()
  quantity: number;
}
export const orderStatus = [
  'pending',
  'processing',
  'shipped',
  'out_for_delivery',
  'delivered',
  'completed',
  'cancelled',
] as const;
export enum OrderStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  SHIPPED = 'shipped',
  OUT_FOR_DELIVERY = 'out_for_delivery',
  DELIVERED = 'delivered',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export class CreateOrderDto {
  @ApiProperty({
    description: 'ID of the buyer placing the order',
    example: '64b8f0f2c9e77c6f4d2e8a1b',
  })
  @IsMongoId()
  buyerId: string;

  @ApiProperty({
    description: 'ID of the shop from which the order is placed',
    example: '64b8f0f2c9e77c6f4d2e8a1b',
  })
  @IsMongoId()
  @IsOptional()
  shopId?: Types.ObjectId;

  @ApiProperty({
    type: [ProductQuantityDto],
    description: 'List of products with their quantities',
    example: [
      {
        productId: '64b8f0f2c9e77c6f4d2e8a1b',
        variantId: '64b8f0f2c9e77c6f4d2e8a1b',
        quantity: 2,
      },
    ],
  })
  @ValidateNested({ each: true })
  @Type(() => ProductQuantityDto)
  @ArrayMinSize(1)
  products: ProductQuantityDto[];

  @ApiProperty({
    description: 'ID of the cart associated with the order',
    example: '64b8f0f2c9e77c6f4d2e8a1b',
  })
  @IsMongoId()
  cartId: string;

  // @ApiPropertyOptional({
  //   description: 'Total amount for the order',
  //   example: '64b8f0f2c9e77c6f4d2e8a1b',
  // })
  // @IsOptional()
  // @IsNumber()
  // totalAmount?: number;

  // @IsOptional()
  // @IsNumber()
  // discountedAmount?: number;

  @ApiProperty({
    description: 'Shipping details for the order',
    type: [ShippingDetailsDto],
  })
  @ValidateNested()
  @Type(() => ShippingDetailsDto)
  shippingDetails?: ShippingDetailsDto;

  @ApiPropertyOptional({
    description: 'ID of the payment associated with the order',
    example: '64b8f0f2c9e77c6f4d2e8a1b',
  })
  @IsOptional()
  @IsMongoId()
  paymentId?: string;

  @ApiPropertyOptional({
    description: 'Current status of the order',
    example: 'pending',
    enum: orderStatus,
  })
  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;

  @ApiPropertyOptional({
    description: 'Flag indicating if the order is a review order',
    example: false,
  })
  @IsOptional()
  isReview?: boolean;
}
