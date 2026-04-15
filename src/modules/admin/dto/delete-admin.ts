import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsNotEmpty, IsString } from 'class-validator';

export class DeleteUserDto {
  @ApiProperty({ example: '68fc07eaf1c9ff7bda640d53' })
  @IsNotEmpty()
  @IsString()
  id: string;

   @ApiProperty({
    example: '68fbd46814ab5c771ae23359',
    description: 'The ID of the dispute (must be a valid MongoDB ObjectId)',
  })
  @IsNotEmpty()
  @IsMongoId()
  @IsString()
  disputeId: string;
}
