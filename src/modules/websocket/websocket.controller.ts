import {
  Controller,
  Get,
  Query,
  UseGuards,
  Request,
  Post,
  Body,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';

import { WebsocketService } from './websocket.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from 'src/common/guard/roles.guard';
import { AuthUser } from '../auth/jwt.strategy';
import { SmsGateway } from './sms.gateway';
import { FileInterceptor } from '@nestjs/platform-express';
import { SendFileDto } from './dto/send-file.dto';
import { ApiBody, ApiConsumes } from '@nestjs/swagger';
import { CloudinaryService } from 'src/utils/cloudinary/cloudinary.service';

@Controller('sms')
export class SmsController {
  constructor(
    private readonly wsService: WebsocketService,
    private readonly gateway: SmsGateway,
    private cloudinaryService: CloudinaryService,
  ) {}

  // List conversation messages
  @Get('list')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async listMessages(
    @Query('user') user: string,
    @Request() req: { user: AuthUser },
  ) {
    return await this.wsService.getMessagesForUser(req.user.userId, user);
  }

  // List all messages for current user
  @Get('all-users')
  @UseGuards(JwtAuthGuard)
  async getAllMessages(@Request() req: { user: AuthUser }) {
    return await this.wsService.getAllMessages(req.user.userId);
  }

  // file upload endpoint can be added here
  @Post('file-upload')
  @ApiBody({ type: SendFileDto })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  async uploadFile(
    @Request() req: { user: AuthUser },
    @Body() body: SendFileDto,
    @UploadedFile() image: Express.Multer.File,
  ) {
    if (image) {
      const result = await this.cloudinaryService.uploadImage(image);
      return result.secure_url;
    }
  }
}
