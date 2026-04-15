import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString } from 'class-validator';
import { Role } from 'src/modules/user/schemas/user.schema';

export class UpdatePolicyDto {
  @ApiProperty({
    example: 'Privacy Policy 3',
    description: 'List of policy titles to create',
    type: String,
  })
  @IsString()
  title: string;

  @ApiProperty({
    description: 'Who this policy applies to',
    enum: Role,
    enumName: 'Role',
    example: Role.Seller,
  })
  @IsEnum(Role)
  policyFor: Role;
}
