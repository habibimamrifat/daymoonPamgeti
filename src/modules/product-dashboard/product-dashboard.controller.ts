import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { ProductDashboardService } from './product-dashboard.service';
import { CreateProductDashboardDto } from './dto/create-product-dashboard.dto';
import { UpdateProductDashboardDto } from './dto/update-product-dashboard.dto';
import { ProductService } from '../product/product.service';

@Controller('product-dashboard')
export class ProductDashboardController {
  constructor(
    private readonly productDashboardService: ProductDashboardService,
    private readonly productService: ProductService,
  ) {}

  @Get('total-product')
  async totalProduct(@Body() body: string) {
    return await this.productDashboardService.totalProduct();
  }

  @Get('all-products')
  findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
    @Query('subcategoryId') subcategoryId?: string,
  ) {
    const allProducts = this.productService.findAll(
      Number(page),
      Number(limit),
      subcategoryId,
      search,
    );

    return allProducts;
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productDashboardService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateProductDashboardDto: UpdateProductDashboardDto,
  ) {
    return this.productDashboardService.update(+id, updateProductDashboardDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productDashboardService.remove(+id);
  }
}
