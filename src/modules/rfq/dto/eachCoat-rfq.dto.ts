import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsString,
  Min,
} from 'class-validator';

export class EachCoatRfqDto {
  @ApiProperty({
    description: 'RFQ id',
    example: '64a7f0c8e4b0f5d6c8e4b0f5',
  })
  @IsNotEmpty()
  @IsMongoId()
  rfqId: string;

  @ApiProperty({
    description: 'Maximum price offered for this coat (fixed)',
    example: 120.5,
  })
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxPrice: number;

  @ApiProperty({
    description: 'Quantity requested',
    example: 2,
  })
  @IsNotEmpty()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  quantity: number;

  @ApiProperty({
    description: 'Details / notes for this quote',
    example: 'Coat finished with water-resistant coating, include packaging',
  })
  @IsNotEmpty()
  @IsString()
  detail: string;
}
