import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { Types } from 'mongoose';

export class CreateProductDto {
  @ApiProperty({
    type: String,
    example: '652f8b7e1234567890abcd12',
    description: 'Category ID',
  })
  @IsMongoId()
  @IsNotEmpty()
  categoryId: Types.ObjectId;

  @ApiProperty({
    type: String,
    example: '652f8b7e1234567890abcd34',
    description: 'Subcategory ID',
  })
  @IsMongoId()
  @IsNotEmpty()
  subCategoryId: Types.ObjectId;

  @ApiProperty({
    example: 'Eco-Friendly Bamboo Bottle',
    description: 'Product name',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    type: [String],
    example: ['eco', 'bottle', 'bamboo'],
    description: 'Product tags',
  })
  @IsArray()
  @IsOptional()
  tags?: string[];

  @ApiProperty({
    example: 'A reusable, lightweight bamboo water bottle.',
    description: 'Product description',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    type: 'array',
    items: { type: 'string', format: 'binary' },
    description: 'Product image files',
  })
  @IsOptional()
  images?: string[];

  @ApiProperty({ type: [String], description: 'Variant IDs', required: false })
  @IsArray()
  @IsOptional()
  variantIds?: Types.ObjectId[];

  @ApiProperty({ type: [String], description: 'Review IDs', required: false })
  @IsArray()
  @IsOptional()
  reviewIds?: Types.ObjectId[];

  @ApiProperty({ type: String, description: 'View ID', required: false })
  @IsMongoId()
  @IsOptional()
  views?: Types.ObjectId;

  @ApiProperty({ example: 'Bangladesh', description: 'Product origin country' })
  @IsString()
  @IsNotEmpty()
  origin: string;

  @ApiProperty({ example: 'SKU123456', description: 'Stock Keeping Unit' })
  @IsString()
  @IsNotEmpty()
  sku: string;

  @ApiProperty({
    type: [String],
    example: ['ISO 14001', 'FDA Approved'],
    description: 'Product certifications',
    required: false,
  })
  @IsArray()
  @IsOptional()
  certifications?: string[];

  @ApiProperty({
    type: 'array',
    items: { type: 'string', format: 'binary' },
    description: 'Supporting document files (PDF, etc.)',
    required: false,
  })
  @IsOptional()
  documents?: string[];

  @ApiProperty({
    type: [String],
    example: ['Sustainable sourcing', 'Biodegradable'],
    description: 'Sustainability information',
    required: false,
  })
  @IsArray()
  @IsOptional()
  sustainabilityInfo?: string[];

  @ApiProperty({
    example: '2 years manufacturer warranty',
    description: 'Warranty information',
    required: false,
  })
  @IsString()
  @IsOptional()
  warranty?: string;
}
