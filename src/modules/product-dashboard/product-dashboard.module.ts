import { Module } from '@nestjs/common';
import { ProductDashboardService } from './product-dashboard.service';
import { ProductDashboardController } from './product-dashboard.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Product, ProductSchema } from '../product/schema/product.schema';
import { ProductModule } from '../product/product.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Product.name, schema: ProductSchema }]),
    ProductModule,
  ],
  controllers: [ProductDashboardController],
  providers: [ProductDashboardService],
})
export class ProductDashboardModule {}
