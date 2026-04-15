import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsString } from 'class-validator';

export class OnboardSellerDto {
  @ApiProperty({
    example: '64a7f0c2e4b0c8b1a1d2e3f4',
  })
  @IsMongoId()
  shopId: string;

  @ApiProperty({
    example: 'seller@gmail.com',
  })
  @IsString()
  email: string;
}
