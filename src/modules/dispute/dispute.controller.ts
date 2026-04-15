import {
  Controller,
  Post,
  Body,
  UseInterceptors,
  UploadedFiles,
  UseGuards,
  Req,
  Get,
  Param,
  Query,
  Patch,
} from '@nestjs/common';
import { DisputeService } from './dispute.service';
import { CreateDisputeDto } from './dto/create-dispute.dto';
import { ApiBody, ApiConsumes } from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';
import { multerStorage, imageFileFilter } from 'src/utils/multer';
import { CloudinaryService } from 'src/utils/cloudinary/cloudinary.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthUser } from '../auth/jwt.strategy';
import { RolesGuard } from 'src/common/guard/roles.guard';
import { Role } from '../user/schemas/user.schema';
import { Roles } from 'src/common/decorator/roles.decorator';

@Controller('dispute')
export class DisputeController {
  constructor(
    private readonly disputeService: DisputeService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: CreateDisputeDto })
  @UseInterceptors(
    FilesInterceptor('image', 10, {
      storage: multerStorage,
      fileFilter: imageFileFilter,
    }),
  )
  async create(
    @Body() createDisputeDto: CreateDisputeDto,
    @Req() req: { user: AuthUser },
    @UploadedFiles() files?: Express.Multer.File[],
  ) {
    let imageUrls: string[] = [];
    const user = req.user.userId;
    if (files && files.length > 0) {
      const uploadResults = await Promise.all(
        files.map((file) => this.cloudinaryService.uploadImage(file)),
      );
      imageUrls = uploadResults.map((res) => res.secure_url);
    }
    return await this.disputeService.create(user, createDisputeDto, imageUrls);
  }

  @Get('/')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin)
  @Get()
  async getAllDisputes(
    @Query('limit') limit?: number,
    @Query('page') page?: number,
    @Query('status') status?: string,
  ) {
    return this.disputeService.getAllDisputes(limit, page, status);
  }

  @Patch('/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin)
  async discardReport(@Param('id') id: string) {
    return await this.disputeService.discardReport(id);
  }
}
