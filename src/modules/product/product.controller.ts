import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
  Query,
  Req,
  NotAcceptableException,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from 'src/common/guard/roles.guard';
import { Roles } from 'src/common/decorator/roles.decorator';
import { Role } from '../user/schemas/user.schema';
import {
  AnyFilesInterceptor,
  FileFieldsInterceptor,
} from '@nestjs/platform-express';
import { CloudinaryService } from 'src/utils/cloudinary/cloudinary.service';
import { AuthUser } from '../auth/jwt.strategy';
import { ApiBody, ApiConsumes } from '@nestjs/swagger';
import { OptionalAuthGuard } from 'src/common/guard/optional-auth.guard';
import { ViewService } from '../view/view.service';
import { ApiQuery } from '@nestjs/swagger';

@Controller('product')
export class ProductController {
  constructor(
    private productService: ProductService,
    private cloudinaryService: CloudinaryService,
    private readonly viewService: ViewService,
  ) {}

  @Post('create-product')
  @ApiBody({ type: CreateProductDto })
  @ApiConsumes('multipart/form-data')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Seller)
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'images', maxCount: 10 },
      { name: 'documents', maxCount: 10 },
    ]),
  )
  async create(
    @Req() req: { user: AuthUser },
    @Body('data') data: string,
    @UploadedFiles()
    files: {
      images: Express.Multer.File[];
      documents?: Express.Multer.File[];
    },
  ) {
    const dto: CreateProductDto = JSON.parse(data) as CreateProductDto;

    if (!files || files.images.length < 1) {
      throw new NotAcceptableException('Image is required!');
    }

    if (files && files.images.length > 0) {
      const uploadedImages: string[] = [];
      for (const file of files.images) {
        const result = await this.cloudinaryService.uploadImage(file);
        uploadedImages.push(result.secure_url);
      }
      dto.images = uploadedImages;
    }

    if (files && files.images.length > 0) {
      const uploadedImages: string[] = [];
      for (const file of files.images) {
        const result = await this.cloudinaryService.uploadImage(file);
        uploadedImages.push(result.secure_url);
      }
      dto.images = uploadedImages;
    }

    if (files && files.documents && files.documents.length > 0) {
      // ✅ Upload documents
      const documentUrls = files.documents
        ? await Promise.all(
            files.documents.map((file) =>
              this.cloudinaryService.uploadFile(file),
            ),
          )
        : [];

      dto.documents = documentUrls.map(
        (doc: { secure_url: string }) => doc?.secure_url,
      );
    }

    // 3️⃣ Add sellerId from JWT
    const sellerId = req.user.userId;
    const product = this.productService.create(dto, sellerId);
    return product;
  }

  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'subcategoryId', required: false, type: String })
  @ApiQuery({ name: 'categoryId', required: false, type: String })
  @ApiQuery({ name: 'sellerId', required: false, type: String })
  @UseGuards(OptionalAuthGuard)
  @Get('all-products')
  findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
    @Query('subcategoryId') subcategoryId?: string,
    @Query('categoryId') categoryId?: string,
    @Query('sellerId') sellerId?: string,
    @Req() req?: { user?: AuthUser },
    // @Query('attributes') attributes?: string,
  ) {
    const allProducts = this.productService.findAll(
      Number(page),
      Number(limit),
      subcategoryId,
      search,
      categoryId,
      req?.user?.userId,
      sellerId,
      // attributes,
    );
    return allProducts;
  }

  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @Get('my-products')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Seller)
  async findMyProducts(
    @Req() req: { user: AuthUser },
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    const products = await this.productService.findBySeller(
      req.user,
      Number(page),
      Number(limit),
    );
    return products;
  }

  @UseGuards(OptionalAuthGuard)
  @Get(':id')
  async findOne(@Param('id') id: string, @Req() req?: { user: AuthUser }) {
    const userId = req?.user?.userId;
    await this.viewService.trackProductView(id, userId);
    const singleProduct = this.productService.findOne(id, userId);

    return singleProduct;
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Seller)
  @UseInterceptors(AnyFilesInterceptor())
  async update(
    @Req() req: { user: AuthUser },
    @Param('id') id: string,
    @Body('data') data: string,
    @UploadedFiles() files?: Express.Multer.File[],
  ) {
    const dto: UpdateProductDto = JSON.parse(data) as UpdateProductDto;

    if (files && files.length > 0) {
      const uploadedImages: string[] = [];
      for (const file of files) {
        const result = await this.cloudinaryService.uploadImage(file);
        uploadedImages.push(result.secure_url);
      }
      dto.images = uploadedImages;
    }

    const updatedProduct = await this.productService.update(req.user, id, dto);

    return updatedProduct;
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Seller)
  async remove(@Req() req: { user: AuthUser }, @Param('id') id: string) {
    await this.productService.remove(req.user, id);
    return {
      success: true,
      message: 'Product deleted successfully',
      data: null,
    };
  }
}
