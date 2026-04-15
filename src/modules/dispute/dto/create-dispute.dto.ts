import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsArray, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Express } from 'express';

export class CreateDisputeDto {
  @ApiProperty({
    description: 'User ID of the person being complained against',
    example: '64f1234abcd5678ef9012346',
  })
  @IsNotEmpty()
  @IsString()
  complainedAgainst: string;

  @ApiProperty({
    description: 'Reasons for the dispute',
    example: ['reason1', 'reason2'],
    type: [String],
  })
  @IsArray()
  @IsNotEmpty({ each: true })
  @IsString({ each: true })
  @Transform(({ value }: { value: unknown }) => {
    // If the value comes as a string (from form-data), parse it
    if (typeof value === 'string') {
      try {
        return JSON.parse(value) as string[];
      } catch {
        // If parsing fails, wrap single value in array
        return [value];
      }
    }
    // If value is already an array, return it; otherwise wrap in array
    return (Array.isArray(value) ? value : [value]) as string[];
  })
  reason: string[];

  @ApiProperty({
    description: 'Optional images to upload',
    type: 'array',
    items: { type: 'string', format: 'binary' },
    required: false,
  })
  @IsOptional()
  image?: Express.Multer.File[];

  @ApiProperty({
    description: 'Detailed description of the dispute',
    example: 'The user engaged in fraudulent activity...',
  })
  @IsNotEmpty()
  @IsString()
  description: string;
}
