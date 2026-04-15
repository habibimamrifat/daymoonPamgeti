import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsMongoId,
  IsOptional,
  IsNumber,
  Min,
  Max,
} from 'class-validator';

export class CreateReviewDto {
  @ApiProperty({
    example: '64a7f0c2e4b0c8b1a1d2e3f4',
  })
  @IsMongoId()
  productId: string;

  @ApiProperty({
    example: '64a7f0c2e4b0c8b1a1d2e3f4',
  })
  @IsMongoId()
  orderId: string;

  @ApiProperty({
    example: 5,
    description: 'Rating between 1 and 5',
  })
  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiProperty({
    example: 'Great product!',
    required: false,
  })
  @IsOptional()
  @IsNotEmpty()
  comment?: string;
}
