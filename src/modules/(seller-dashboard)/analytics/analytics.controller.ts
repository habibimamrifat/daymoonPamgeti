import {
  ConflictException,
  Controller,
  Get,
  Param,
  Query,
} from '@nestjs/common';
import { AnalyticsService } from './analytics.service';

@Controller('dashboard')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('analytics/:shopId')
  async getAnalytics(@Param('shopId') shopId: string) {
    try {
      return await this.analyticsService.get(shopId);
    } catch (err) {
      console.log(err);
      throw err;
    }
  }
  @Get('analytics/:shopId/sele-trands')
  async selesTrends(
    @Param('shopId') shopId: string,
    @Query('from') from?: Date,
    @Query('to') to?: Date,
  ) {
    try {
      const fromDate = from ? new Date(from) : undefined;
      const toDate = to ? new Date(to) : undefined;
      // Ensure that both 'from' and 'to' are provided if any is passed
      if ((from && !to) || (!from && to))
        throw new ConflictException('Both "from" and "to" must be provided.');

      return await this.analyticsService.salesTrends(shopId, {
        from: fromDate!,
        to: toDate!,
      });
    } catch (err) {
      console.log(err);
      throw err;
    }
  }

  // @Get('analytics/:shopId/seles-by-category')
  // async sellsByCategory(@Param('shopId') shopId: string) {
  //   try {
  //     return await this.analyticsService.sellsByCategory(shopId);
  //   } catch (err) {
  //     return err;
  //   }
  // }
}
