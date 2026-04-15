import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Req,
  Headers,
  UseGuards,
  RawBodyRequest,
  Query,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from 'src/common/guard/roles.guard';
import { Roles } from 'src/common/decorator/roles.decorator';
import { Role } from '../user/schemas/user.schema';
import { OnboardSellerDto } from './dto/onboard-seller.dto';
import { AuthUser } from '../auth/jwt.strategy';
import { CreateRefundDto } from './dto/create-refund.dto';

@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('onboard-seller')
  async onboardSeller(@Body() body: OnboardSellerDto) {
    return await this.paymentService.onboardSeller(body.shopId, body.email);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Buyer)
  @Post('create-payment')
  create(@Body() dto: CreatePaymentDto) {
    return this.paymentService.createCheckoutSession(dto);
  }

  // @Post('webhook/stripe')
  // handle(@Req() req: Request, @Headers('stripe-signature') signature: string) {
  //   const rawBody = req.body as Buffer;

  //   return this.paymentService.handleWebhook(rawBody, signature);
  // }

  @Post('webhook/stripe')
  async webhook(
    // @Headers('stripe-signature') signature: string,
    @Req() req: RawBodyRequest<Request>,
  ) {
    return this.paymentService.handleWebhook(req);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Seller)
  @Get('all-payments-seller')
  findAll(
    @Req() req: { user: AuthUser },
    @Query('page') page: number,
    @Query('limit') limit: number,
  ) {
    return this.paymentService.findAllBySeller(req.user.userId, limit, page);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.paymentService.findOne(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Buyer)
  @Get('buyer/:buyerId')
  findByBuyer(
    @Param('buyerId') buyerId: string,
    @Query('limit') limit: number,
    @Query('page') page: number,
  ) {
    return this.paymentService.findByBuyer(buyerId, page, limit);
  }

  @Post('create-refund')
  async createRefund(@Body() dto: CreateRefundDto) {
    const result = await this.paymentService.createRefund(dto);

    return result;
  }
}
