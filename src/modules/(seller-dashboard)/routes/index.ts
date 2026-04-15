import { Routes } from '@nestjs/core';
import { SellerDashboardModule } from '../seller-dashboard.module';

export const routes: Routes = [
  {
    path: '/dashboard',
    module: SellerDashboardModule,
  },
];
