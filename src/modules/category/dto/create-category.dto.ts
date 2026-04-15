import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsNotEmpty } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({
    example: 'Electronics',
  })
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Files to upload',
    type: 'array',
    items: { type: 'string', format: 'binary' },
  })
  @IsArray()
  @Type(() => Object)
  image: string;
}
