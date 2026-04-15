import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  Query,
  UseInterceptors,
  UploadedFile,
  NotAcceptableException,
} from '@nestjs/common';
import { SubCategoryService } from './sub-category.service';
import { CreateSubCategoryDto } from './dto/create-sub-category.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from 'src/common/guard/roles.guard';
import { Roles } from 'src/common/decorator/roles.decorator';
import { Role } from '../user/schemas/user.schema';
import { FileInterceptor } from '@nestjs/platform-express';
import { CloudinaryService } from 'src/utils/cloudinary/cloudinary.service';
import { ApiBody, ApiConsumes } from '@nestjs/swagger';

@Controller('sub-category')
export class SubCategoryController {
  constructor(
    private subCategoryService: SubCategoryService,
    private cloudinaryService: CloudinaryService,
  ) {}

  @ApiBody({ type: CreateSubCategoryDto })
  @ApiConsumes('multipart/form-data')
  @Post('create-sub-category')
  @UseInterceptors(FileInterceptor('image'))
  async create(
    @Body('data') data: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const dto: CreateSubCategoryDto = JSON.parse(data) as CreateSubCategoryDto;

    if (!file) {
      throw new NotAcceptableException('Image is required!');
    }

    if (file) {
      const result = await this.cloudinaryService.uploadImage(file);
      dto.image = result.secure_url;
    }

    const subCategory = this.subCategoryService.create(dto);

    return subCategory;
  }

  @Get('all-sub-categories')
  findAll() {
    const allSubCategory = this.subCategoryService.findAll();

    return allSubCategory;
  }

  @Get()
  async findAllByCategory(@Query('categoryId') categoryId?: string) {
    if (categoryId) {
      return this.subCategoryService.findAllByCategory(categoryId);
    }
    return this.subCategoryService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    const subCategory = this.subCategoryService.findOne(id);

    return subCategory;
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Seller)
  update(@Param('id') id: string, @Body() dto: Partial<CreateSubCategoryDto>) {
    const updatedSubCategory = this.subCategoryService.update(id, dto);

    return updatedSubCategory;
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Seller)
  remove(@Param('id') id: string) {
    const deletedSubCategory = this.subCategoryService.remove(id);

    return deletedSubCategory;
  }
}
