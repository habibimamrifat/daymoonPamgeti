import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsString } from 'class-validator';

export class RequestRefundDto {
  @ApiProperty({
    type: String,
    description: 'Invoice ID',
    example: '69034cc03706e7c458ad07a7',
  })
  @IsString()
  @IsMongoId()
  invoiceId: string;

  @ApiProperty({
    type: String,
    description: 'Reason of refund',
    example: 'Defective product',
  })
  @IsString()
  reason: string;

  @ApiProperty({
    type: String,
    description: 'Description',
    example: 'The product stopped working after one week of use.',
  })
  @IsString()
  description: string;

  @ApiProperty({
    type: String,
    description: 'Description',
    enum: ['full', 'partial', 'replacement'],
  })
  preferredResolution: string;
}
