import { Module } from '@nestjs/common';
import { SmsGateway } from './sms.gateway';
import { MongooseModule } from '@nestjs/mongoose';
import { Message, MessageSchema } from './schemas/message.schema';
import { WebsocketService } from './websocket.service';
import { SmsController } from './websocket.controller';
import { User, UserSchema } from '../user/schemas/user.schema';
import { CloudinaryModule } from 'src/utils/cloudinary/cloudinary.module';
import { Profile, ProfileSchema } from '../user/schemas/profile.schema';
import { JwtService } from '@nestjs/jwt';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Message.name, schema: MessageSchema },
      { name: User.name, schema: UserSchema },
      { name: Profile.name, schema: ProfileSchema },
    ]),
    CloudinaryModule,
  ],
  controllers: [SmsController],
  providers: [SmsGateway, WebsocketService, JwtService],
})
export class WebsocketModule {}
