/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Body, Controller, Get, Param, Put } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { Roles } from 'src/common/decorator/roles.decorator';
import { Role } from 'src/modules/user/schemas/user.schema';
import { CreateOrderDto } from 'src/modules/order/dto/create-order.dto';

@Controller('overview')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get(':shopId')
  @Roles(Role.Seller)
  async getShopDashboard(@Param('shopId') shopId: string) {
    try {
      const data = await this.dashboardService.getShopDashboard(shopId);
      return data;
    } catch (err) {
      return err;
    }
  }

  @Put('update/:orderId/:shopId')
  @Roles(Role.Seller)
  async UpdateOrderStatus(
    @Param('orderId') orderId: string,
    @Param('shopId') shopId: string,
    @Body() body: Partial<CreateOrderDto>,
  ) {
    return await this.dashboardService.updateOrder(orderId, shopId, body);
  }
}
