import { Module } from '@nestjs/common';
import { StripeService } from './stripe.service';
import { OrderModule } from 'src/modules/order/order.module';
import { MongooseModule } from '@nestjs/mongoose';
import { Order, OrderSchema } from 'src/modules/order/schema/order.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Order.name, schema: OrderSchema }]),
  ],
  providers: [StripeService, OrderModule],
})
export class StripeModule {}
