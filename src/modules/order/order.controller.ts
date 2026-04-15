import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { Role } from '../user/schemas/user.schema';
import { Roles } from 'src/common/decorator/roles.decorator';
import { ApiProperty, ApiQuery } from '@nestjs/swagger';
import { RolesGuard } from 'src/common/guard/roles.guard';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Buyer)
  @ApiProperty({
    type: CreateOrderDto,
    description: 'Create Order',
  })
  @Post('create-order')
  async create(@Body() dto: CreateOrderDto) {
    const result = await this.orderService.create(dto);

    return result;
  }

  @UseGuards(JwtAuthGuard)
  @Get('all-orders')
  findAll() {
    return this.orderService.findAll();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiQuery({ name: 'orderStatus', required: false })
  @Get('all-orders/seller/:shopId')
  @Roles(Role.Seller)
  findAllOrdersBySeller(
    @Param('shopId') shopId: string,
    @Query('orderStatus') orderStatus?: string,
  ) {
    return this.orderService.findAllOrdersBySeller(shopId, orderStatus);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get('all-orders/buyer/:buyerId')
  @Roles(Role.Buyer)
  findAllOrdersByBuyer(@Param('buyerId') buyerId: string) {
    return this.orderService.findAllOrdersByBuyer(buyerId);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.orderService.findOne(id);
  }
}
