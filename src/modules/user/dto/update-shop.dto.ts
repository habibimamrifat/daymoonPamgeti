import {
  IsOptional,
  IsString,
  IsArray,
  ValidateNested,
  IsNumber,
  IsBoolean,
  IsNotEmpty,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class RefundPolicyDto {
  @IsNumber()
  minimumDays: number;

  @IsNumber()
  reductionPercentage: number;

  @IsArray()
  @IsString({ each: true })
  appliedOnProducts: string[];
}

class BusinessAddressDto {
  @ApiProperty({ example: 'Bangladesh', description: 'Country name' })
  @IsString()
  @IsNotEmpty()
  country: string;

  @ApiProperty({
    example: 'Dhaka Division',
    description: 'State or division name',
  })
  @IsString()
  @IsNotEmpty()
  state: string;

  @ApiProperty({ example: 'Dhaka', description: 'City name' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({
    example: 'House 23, Road 4, Dhanmondi',
    description: 'Street line 1',
  })
  @IsString()
  @IsNotEmpty()
  streetLine1: string;

  @ApiProperty({ example: 'Flat 2B', description: 'Street line 2 (optional)' })
  @IsOptional()
  @IsString()
  streetLine2?: string;

  @ApiProperty({ example: '1209', description: 'Postal or ZIP code' })
  @IsString()
  @IsNotEmpty()
  postalCode: string;
}

export class UpdateShopDto {
  // Business details
  @IsOptional() @IsString() businessName?: string;
  @IsOptional() @IsString() businessType?: string;
  @IsOptional() @IsString() businessDesc?: string;
  @ApiProperty({
    description: 'Business address details',
    type: () => BusinessAddressDto,
  })
  @ValidateNested()
  @Type(() => BusinessAddressDto)
  businessAddress: BusinessAddressDto;
  @IsOptional() @IsString() country?: string;
  @IsOptional() @IsString() phoneNumber?: string;

  // Store details
  @IsOptional() @IsString() storeLogo?: string;
  @IsOptional() @IsString() storeBanner?: string;
  @IsOptional() @IsString() storeDesc?: string;
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  socialMediaLinks?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) productCategory?: string[];
  @IsOptional() @IsString() productShipping?: string;

  // Refund policy
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => RefundPolicyDto)
  refund_policy?: RefundPolicyDto[];

  // Payment setup
  @IsOptional() @IsString() paymentMethod?: string;
  @IsOptional() @IsString() accountHolderName?: string;
  @IsOptional() @IsString() accountNumber?: string;
  @IsOptional() @IsString() taxId?: string;
  @IsOptional() @IsBoolean() acceptPrivacyPolicy?: boolean;
}
