import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
} from 'class-validator';
import { Types } from 'mongoose';

export class CustomInvoiceDto {
  @ApiProperty({
    description: 'Order ID',
    example: '64a7f0c8e4b0f5d6c8e4b0f5',
  })
  @IsNotEmpty()
  @IsMongoId()
  orderId: Types.ObjectId;

  @ApiProperty({
    description: 'Invoice amount',
    example: 150,
  })
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  amount: number;

  @ApiPropertyOptional({
    description: 'Shipping method',
    enum: ['STANDARD', 'EXPRESS', 'SELF_SHIPPING'],
    example: 'EXPRESS',
  })
  @IsString()
  @IsIn(['STANDARD', 'EXPRESS', 'SELF_SHIPPING'])
  shippingMethod?: string;

  @ApiPropertyOptional({
    description: 'Invoice amount',
    example: 9.9,
  })
  @IsNumber()
  @IsPositive()
  shippingFee?: number;
}
