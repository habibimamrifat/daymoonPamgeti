import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
  Req,
} from '@nestjs/common';
import { RefundService } from './refund.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from 'src/common/guard/roles.guard';
import { Roles } from 'src/common/decorator/roles.decorator';
import { Role } from '../user/schemas/user.schema';
import { ApiBody } from '@nestjs/swagger';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { RequestRefundDto } from './dto/request-refund.dto';
import { AuthUser } from '../auth/jwt.strategy';

@Controller('refund')
export class RefundController {
  constructor(private readonly refundService: RefundService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBody({ type: RequestRefundDto })
  @Roles(Role.Buyer)
  @Post('request-refund')
  @UseInterceptors(AnyFilesInterceptor())
  async requestRefund(
    @Body('data') dto: string,
    @UploadedFiles() images: Express.Multer.File[],
    @Req() req: { user: AuthUser },
  ) {
    const parsedDto = JSON.parse(dto) as RequestRefundDto;

    const userId = req.user.userId;
    return this.refundService.requestRefund(parsedDto, userId, images);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my-requests')
  findMyRequests(@Req() req: { user: AuthUser }) {
    return this.refundService.findMyRequests(req.user);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.refundService.findOne(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.refundService.remove(id);
  }
}
