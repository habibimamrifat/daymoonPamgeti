import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsNumber, Min } from 'class-validator';

export class AddToCartDto {
  @ApiProperty({
    description: 'ID of the product to add to cart',
    example: '64b8f0f2c9e77c6f4d2e8a1b',
  })
  @IsMongoId()
  productId: string;

  @ApiProperty({
    description: 'ID of the product variant to add to cart',
    example: '64b8f0f2c9e77c6f4d2e8a1b',
  })
  @IsMongoId()
  variantId: string;

  @ApiProperty({
    example: 1,
  })
  @IsNumber()
  @Min(1)
  quantity?: number = 1;
}
