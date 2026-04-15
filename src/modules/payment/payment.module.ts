import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { Payment, PaymentSchema } from './schema/payment.schema';
import { OrderModule } from '../order/order.module';
import { Order, OrderSchema } from '../order/schema/order.schema';
import { Shop, ShopSchema } from '../user/schemas/shop.schema';
import { Product, ProductSchema } from '../product/schema/product.schema';
import { Cart, CartSchema } from '../cart/schema/cart.schema';
import { Payout, PayoutSchema } from './schema/payouts.schema';
import {
  CustomInvoice,
  CustomInvoiceSchema,
} from '../custom-invoice/schema/invoice.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Payment.name, schema: PaymentSchema },
      { name: Payout.name, schema: PayoutSchema },
      { name: Shop.name, schema: ShopSchema },
      { name: Product.name, schema: ProductSchema },
      { name: Cart.name, schema: CartSchema },
      { name: CustomInvoice.name, schema: CustomInvoiceSchema },
    ]),
    OrderModule,
    MongooseModule.forFeature([{ name: Order.name, schema: OrderSchema }]),
  ],
  providers: [PaymentService],
  controllers: [PaymentController],
})
export class PaymentModule {}
