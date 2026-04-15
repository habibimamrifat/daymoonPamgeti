import { Injectable } from '@nestjs/common';
import { CreateProductDashboardDto } from './dto/create-product-dashboard.dto';
import { UpdateProductDashboardDto } from './dto/update-product-dashboard.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product } from '../product/schema/product.schema';

@Injectable()
export class ProductDashboardService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<Product>,
  ) {}
  async totalProduct() {
    const products = await this.productModel.find();
    const allVariantIds = products.flatMap((p) => p.variantIds);
    return {
      totalProducts: products.length,
      totalVarient: allVariantIds.length,
    };
  }

  async allProductInfo() {
    const products = await this.productModel.find();
    return products;
  }

  findOne(id: number) {
    return `This action returns a #${id} productDashboard`;
  }

  update(id: number, updateProductDashboardDto: UpdateProductDashboardDto) {
    return `This action updates a #${id} productDashboard`;
  }

  remove(id: number) {
    return `This action removes a #${id} productDashboard`;
  }
}
