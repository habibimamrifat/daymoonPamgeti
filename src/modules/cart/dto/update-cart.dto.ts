// src/cart/dto/update-cart.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min, IsOptional } from 'class-validator';

export class UpdateCartDto {
  @ApiProperty({
    example: 1,
  })
  @IsInt()
  @Min(1)
  @IsOptional()
  quantity?: number;
}
