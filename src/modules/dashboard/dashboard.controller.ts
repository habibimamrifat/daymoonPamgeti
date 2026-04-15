import { Controller, Get } from '@nestjs/common';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('earnings')
  async create() {
    return await this.dashboardService.totalEarning();
  }

  @Get('categories')
  async findAll() {
    return await this.dashboardService.categoriesData();
  }

  @Get('revenue')
  async totalEarningRevenue() {
    return await this.dashboardService.totalEarningRevenue();
  }
}
