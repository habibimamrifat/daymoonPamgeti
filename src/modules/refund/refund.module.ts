import { Module } from '@nestjs/common';
import { RefundService } from './refund.service';
import { RefundController } from './refund.controller';
import { CloudinaryModule } from 'src/utils/cloudinary/cloudinary.module';
import { MongooseModule } from '@nestjs/mongoose';
import {
  RefundRequest,
  RefundRequestSchema,
} from './schema/refund-request.schema';
import {
  CustomInvoice,
  CustomInvoiceSchema,
} from '../custom-invoice/schema/invoice.schema';

@Module({
  imports: [
    CloudinaryModule,
    MongooseModule.forFeature([
      { name: RefundRequest.name, schema: RefundRequestSchema },
      { name: CustomInvoice.name, schema: CustomInvoiceSchema },
    ]),
  ],
  controllers: [RefundController],
  providers: [RefundService],
})
export class RefundModule {}
