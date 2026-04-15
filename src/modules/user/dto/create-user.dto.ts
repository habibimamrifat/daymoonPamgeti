import {
  IsArray,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { Role, RolesArray } from '../schemas/user.schema';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({
    example: 'seller@gmail.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: '123456',
  })
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @ApiProperty({
    example: 'John Doe',
  })
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({
    example: 'buyer',
    enum: RolesArray,
    required: false,
  })
  @IsOptional()
  @IsEnum(RolesArray)
  @Transform(({ value }): Role | undefined => {
    if (typeof value === 'string') {
      const capitalized = (value.charAt(0).toUpperCase() +
        value.slice(1).toLowerCase()) as Role;
      if (RolesArray.includes(capitalized)) {
        return capitalized;
      }
    }
    return value;
  })
  role?: Role;

  @ApiProperty({
    example: '+1234567890',
    required: false,
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({
    example: 'Acme Corp',
    required: false,
  })
  @IsOptional()
  @IsString()
  companyName?: string;

  // @ApiProperty({
  //   example: true,
  //   required: false,
  // })
  // @IsOptional()
  // isShopCreated?: boolean;

  @ApiProperty({
    description: 'Files to upload',
    type: 'array',
    items: { type: 'string', format: 'binary' },
    required: false,
  })
  @IsOptional()
  @IsArray()
  @Type(() => Object)
  @IsOptional()
  image?: string;
}
