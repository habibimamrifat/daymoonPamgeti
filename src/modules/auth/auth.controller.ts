/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import {
  Body,
  Controller,
  Post,
  Request,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { ChangePasswordDto } from './dto/change-password.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { imageFileFilter, multerStorage } from '../../utils/multer';
import { CloudinaryService } from 'src/utils/cloudinary/cloudinary.service';
import { ApiBody, ApiConsumes } from '@nestjs/swagger';
import { CreateUserDto } from '../user/dto/create-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private cloudinaryService: CloudinaryService,
  ) {}

  @ApiBody({ type: CreateUserDto })
  @ApiConsumes('multipart/form-data')
  @Post('signup')
  @UseInterceptors(
    FileInterceptor('image', {
      storage: multerStorage,
      fileFilter: imageFileFilter,
    }),
  )
  async signup(
    @Body()
    body: CreateUserDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    let imageUrl = process.env.DEFAULT_PROFILE_IMAGE || '';
    if (file) {
      const uploadResult = await this.cloudinaryService.uploadImage(file);
      imageUrl = uploadResult.secure_url;
    }

    const signup = this.authService.signup(
      body.email,
      body.password,
      body.fullName,
      imageUrl,
      body.role,
      body.phone,
      body.companyName,
    );

    return signup;
  }

  @ApiBody({ type: LoginUserDto })
  @Post('login')
  async login(@Body() body: { email: string; password: string }) {
    return this.authService.login(body.email, body.password);
  }

  // Request OTP
  @ApiBody({
    schema: {
      properties: { email: { type: 'string', example: 'seller@gmail.com' } },
    },
  })
  @Post('forgot-password')
  async forgotPassword(@Body() body: { email: string }) {
    return this.authService.forgotPassword(body.email);
  }

  @Post('verify-otp')
  async verifyOtp(@Body() body: VerifyOtpDto) {
    return this.authService.verifyOtpAndGetResetToken(body.email, body.otp);
  }

  @ApiBody({
    schema: {
      properties: {
        resetToken: {
          type: 'string',
          example: 'ealkjiowefweifiejfiefweifewoi',
        },
        newPassword: { type: 'string', example: '567890' },
      },
    },
  })
  @Post('set-new-password')
  async setNewPassword(
    @Body() body: { newPassword: string; resetToken: string },
  ) {
    return this.authService.setNewPassword(body.resetToken, body.newPassword);
  }

  // Change password (logged-in user)
  @UseGuards(JwtAuthGuard)
  @Post('change-password')
  async changePassword(@Request() req, @Body() dto: ChangePasswordDto) {
    return this.authService.changePassword(req.user.userId, dto);
  }
}
