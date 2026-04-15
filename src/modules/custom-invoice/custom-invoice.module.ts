import { Module } from '@nestjs/common';
import { CustomInvoiceController } from './custom-invoice.controller';
import { CustomInvoiceService } from './custom-invoice.service';
import { MongooseModule } from '@nestjs/mongoose';
import { CustomInvoice, CustomInvoiceSchema } from './schema/invoice.schema';
import { Order, OrderSchema } from '../order/schema/order.schema';
import { User, UserSchema } from '../user/schemas/user.schema';

@Module({
  imports:[
    MongooseModule.forFeature([{name:CustomInvoice.name, schema:CustomInvoiceSchema}]),
    MongooseModule.forFeature([{name:Order.name, schema:OrderSchema}]),
    MongooseModule.forFeature([{name:User.name, schema:UserSchema}]),
    
  ],
  controllers: [CustomInvoiceController],
  providers: [CustomInvoiceService]
})
export class CustomInvoiceModule {}
