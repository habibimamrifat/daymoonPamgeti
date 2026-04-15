import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsMongoId, IsOptional } from 'class-validator';

export class CreateRefundDto {
  @ApiProperty({
    description: 'Invoice ID',
    example: '64a7f0c2e4b0c8b1a1d2e3f4',
  })
  @IsMongoId()
  invoiceId: string;

  @ApiPropertyOptional({
    type: Number,
    description: 'If partial amount',
    example: '50',
  })
  @IsOptional()
  amount?: number;
}
