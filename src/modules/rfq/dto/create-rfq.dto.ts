import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsMongoId,
  IsOptional,
  IsNumber,
  Min,
  IsString,
} from 'class-validator';

export class CreateRfqDto {
  @ApiProperty({
    example: '64a7f0c2e4b0c8b1a1d2e3f4',
    description: 'Category ID',
  })
  @IsMongoId()
  @IsNotEmpty()
  categoryId: string;

  @ApiProperty({
    example: '64a7f0c2e4b0c8b1a1d2e3f5',
    description: 'Sub Category ID',
  })
  @IsMongoId()
  @IsNotEmpty()
  subCategoryId: string;

  @ApiProperty({
    example: '64a7f0c2e4b0c8b1a1d2e3f6',
    description: 'variant ID',
  })
  @IsMongoId()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({
    example: '64a7f0c2e4b0c8b1a1d2e3f6',
    description: 'Product ID',
  })
  @IsOptional()
  @IsMongoId()
  variantId: string;

  @ApiProperty({
    example: 100,
    description: 'Quantity required',
  })
  @IsNumber()
  @Min(1)
  quantity: number;

  @ApiProperty({
    example: 50,
    description: 'Minimum price offered',
  })
  @IsNumber()
  @Min(0)
  minPrice: number;

  @ApiProperty({
    example: 100,
    description: 'Maximum price offered',
  })
  @IsNumber()
  @Min(0)
  maxPrice: number;

  @ApiProperty({
    example: '2025-12-31',
    description: 'Last date for delivery',
  })
  @IsNotEmpty()
  deliveryLastDate: Date;

  @ApiProperty({
    example: 'Must be made of stainless steel',
    required: false,
  })
  @IsOptional()
  specifications?: string;

  @ApiProperty({
    example: 'Include warranty information',
    required: false,
  })
  @IsOptional()
  additionalInfo?: string;

  @IsString()
  @IsOptional()
  images?: string[];
}
