import { ApiProperty } from '@nestjs/swagger';

export class VerifyOtpDto {
  @ApiProperty({
    example: 'seller@gmail.com',
  })
  email: string;

  @ApiProperty({
    example: '123456',
  })
  otp: string;
}
