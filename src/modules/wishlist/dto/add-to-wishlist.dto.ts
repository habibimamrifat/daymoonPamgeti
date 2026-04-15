import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsOptional } from 'class-validator';

export class AddToWishlistDto {
  @ApiProperty({
    example: '64a7f0c2e4b0c8b1a1d2e3f4',
  })
  @IsMongoId()
  productId: string;

  @ApiProperty({
    example: '64a7f0c2e4b0c8b1a1d2e3f4',
  })
  @IsMongoId()
  @IsOptional()
  variantId?: string;
}
