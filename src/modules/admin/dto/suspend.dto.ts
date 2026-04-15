import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsNotEmpty, IsString } from 'class-validator';

export class SuspendDto {
  @ApiProperty({
    example: '60f7c0b5b4d1c826d8f0e6b7',
    description: 'User ID to be suspended',
  })
  @IsNotEmpty()
  id: string;

  @ApiProperty({
    example: '2025-12-31T23:59:59.999Z',
    description: 'Suspension end date',
  })
  @IsNotEmpty()
  durationInDays: Date;

  @ApiProperty({
    example: '68fbd46814ab5c771ae23359',
    description: 'The ID of the dispute (must be a valid MongoDB ObjectId)',
  })
  @IsNotEmpty()
  @IsMongoId()
  @IsString()
  disputeId: string;
}
