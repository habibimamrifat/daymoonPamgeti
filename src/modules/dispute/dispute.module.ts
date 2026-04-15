import { Module } from '@nestjs/common';
import { DisputeService } from './dispute.service';
import { DisputeController } from './dispute.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Dispute, DisputeSchema } from './schema/dispute.schema';
import { CloudinaryService } from 'src/utils/cloudinary/cloudinary.service';
import { User, UserSchema } from '../user/schemas/user.schema';
import { Policy, PolicySchema } from '../policy/schema/policy.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Dispute.name, schema: DisputeSchema },
      { name: User.name, schema: UserSchema },
      { name: Policy.name, schema: PolicySchema },
    ]),
  ],
  controllers: [DisputeController],
  providers: [DisputeService, CloudinaryService],
})
export class DisputeModule {}
