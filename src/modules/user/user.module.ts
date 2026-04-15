import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './schemas/user.schema';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { Profile, ProfileSchema } from './schemas/profile.schema';
import { Shop, ShopSchema } from './schemas/shop.schema';
import { CloudinaryService } from 'src/utils/cloudinary/cloudinary.service';
import { CloudinaryModule } from 'src/utils/cloudinary/cloudinary.module';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Profile.name, schema: ProfileSchema },
      { name: Shop.name, schema: ShopSchema },
    ]),
    CloudinaryModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'SECRET_KEY',
        signOptions: { expiresIn: '30d' },
      }),
    }),
  ],
  providers: [UserService, CloudinaryService],
  exports: [UserService],
  controllers: [UserController],
})
export class UserModule {}
