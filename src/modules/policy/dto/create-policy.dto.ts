import { ApiProperty } from '@nestjs/swagger';
import { IsArray, ArrayNotEmpty, IsString, IsEnum } from 'class-validator';
import { Role } from 'src/modules/user/schemas/user.schema';

export class CreatePolicyDto {
  @ApiProperty({
    example: ['Privacy Policy 3', 'Privacy Policy 22'],
    description: 'List of policy titles to create',
    type: [String],
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  title: string[];

  @ApiProperty({
    description: 'Who this policy applies to',
    enum: Role,
    enumName: 'Role',
    example: Role.Seller,
  })
  @IsEnum(Role)
  policyFor: Role;
}
