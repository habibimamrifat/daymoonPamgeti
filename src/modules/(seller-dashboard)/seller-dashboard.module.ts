import { Module } from '@nestjs/common';
import { DashboardModule } from './dashboard/dashboard.module';
import { AnalyticsModule } from './analytics/analytics.module';

@Module({
  imports: [
    // RouterModule.register(routes),
    DashboardModule,
    AnalyticsModule,
  ],
  controllers: [],
  providers: [],
  exports: [],
})
export class SellerDashboardModule {}
