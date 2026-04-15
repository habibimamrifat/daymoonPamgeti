import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsString } from 'class-validator';

export class CreatePaymentDto {
  @ApiProperty({
    description: 'Invoice ID',
    example: '64a7f0c2e4b0c8b1a1d2e3f4',
  })
  @IsMongoId()
  invoiceId: string;

  // @ApiPropertyOptional({
  //   example: 99.9,
  // })
  // @IsOptional()
  // @IsNumber()
  // amount?: number;

  @ApiProperty({
    example: 'stripe',
  })
  @IsString()
  method: string;

  @ApiProperty({
    example: 'usd',
  })
  @IsString()
  currency: string;
}
