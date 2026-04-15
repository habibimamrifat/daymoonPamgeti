import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsMongoId, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateShopReviewDto {
  @ApiProperty({
    type: String,
    description: 'ID of the shop being reviewed',
    example: '64a7f0c2e4b0c8b1a1d2e3f4',
  })
  @IsString()
  shopId: string;

  // @ApiProperty({
  //   type: String,
  //   description: 'ID of the user submitting the review',
  //   example: '64a7f0c2e4b0c8b1a1d2e3f5',
  // })
  // @IsString()
  // reviewerId: string;

    @ApiProperty({
      example: '64a7f0c2e4b0c8b1a1d2e3f4',
    })
    @IsMongoId()
    @IsOptional()
    orderId: string;

  @ApiProperty({
    type: Number,
    description: 'Rating for the shop (1-5)',
    minimum: 1,
    maximum: 5,
    example: 5,
  })
  @IsNumber()
  rating: number;

  @ApiPropertyOptional({
    type: String,
    description: 'Optional comment for the review',
    example: 'Great shop with excellent service!',
    required: false,
  })
  @IsOptional()
  @IsString()
  comment?: string;
}
