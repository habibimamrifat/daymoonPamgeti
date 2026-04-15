import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsMongoId,
  IsNumber,
  IsOptional,
  IsArray,
  IsString,
  IsNotEmpty,
  IsObject,
} from 'class-validator';

export class CreateVariantDto {
  @ApiProperty({
    example: '64a7f0c2e4b0c8b1a1d2e3f4',
  })
  @IsMongoId()
  productId: string;

  @ApiProperty({
    example: 'Example Variant Name',
  })
  @IsString()
  variantName: string;

  @ApiProperty({
    example: 100,
  })
  @IsNumber()
  pricePerUnit: number;

  @ApiPropertyOptional({
    example: 120,
  })
  @IsOptional()
  @IsNumber()
  oldPrice?: number;

  @ApiProperty({
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  minimumOrderQuantity?: number;

  @ApiProperty({
    description: 'Files to upload',
    type: 'array',
    items: { type: 'string', format: 'binary' },
    required: true,
  })
  @IsArray()
  @Type(() => Object)
  images: string[];

  @ApiProperty({ example: 7, description: 'Lead time in days' })
  @IsNumber()
  @IsNotEmpty()
  leadTime: number;

  @ApiProperty({
    example: { length: 10, width: 5, height: 20 },
    description: 'Product dimensions (L × W × H)',
  })
  @IsObject()
  @IsNotEmpty()
  dimensions: { length: number; width: number; height: number };

  @ApiProperty({ example: 1.2, description: 'Product weight in kilograms' })
  @IsNumber()
  @IsNotEmpty()
  weight: number;

  @ApiProperty({ example: 'Bamboo', description: 'Material type' })
  @IsString()
  @IsNotEmpty()
  material: string;

  @ApiProperty({
    example: 'Smooth finish',
    description: 'Product texture',
    required: false,
  })
  @IsString()
  @IsOptional()
  texture?: string;
}
