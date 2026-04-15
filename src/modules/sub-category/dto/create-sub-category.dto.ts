import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsMongoId, IsArray } from 'class-validator';

export class CreateSubCategoryDto {
  @ApiProperty({
    example: 'Smartphones',
  })
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: '64a7f0c2e4b0c8b1a1d2e3f4',
  })
  @IsMongoId()
  categoryId: string;

  @ApiProperty({
    description: 'Files to upload',
    type: 'array',
    items: { type: 'string', format: 'binary' },
  })
  @IsArray()
  @Type(() => Object)
  image: string;
}
