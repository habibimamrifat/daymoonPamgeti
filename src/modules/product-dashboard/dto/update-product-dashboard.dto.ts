import { PartialType } from '@nestjs/mapped-types';
import { CreateProductDashboardDto } from './create-product-dashboard.dto';

export class UpdateProductDashboardDto extends PartialType(CreateProductDashboardDto) {}
