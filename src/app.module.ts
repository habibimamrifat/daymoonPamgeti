import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UserModule } from './modules/user/user.module';
import { AuthModule } from './modules/auth/auth.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProductModule } from './modules/product/product.module';
import { VariantModule } from './modules/variant/variant.module';
import { SubCategoryModule } from './modules/sub-category/sub-category.module';
import { CategoryModule } from './modules/category/category.module';
import { OrderModule } from './modules/order/order.module';
import { PaymentModule } from './modules/payment/payment.module';
import { ShipmentModule } from './modules/shipment/shipment.module';
import { ReviewModule } from './modules/review/review.module';
import { CartModule } from './modules/cart/cart.module';
import { WishlistModule } from './modules/wishlist/wishlist.module';
import { ShopModule } from './modules/shop/shop.module';
import { StripeModule } from './utils/stripe/stripe.module';
import { WebsocketModule } from './modules/websocket/websocket.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { ProductDashboardModule } from './modules/product-dashboard/product-dashboard.module';
import { SellerDashboardModule } from './modules/(seller-dashboard)/seller-dashboard.module';
import { ViewModule } from './modules/view/view.module';
import { RfqModule } from './modules/rfq/rfq.module';
import { CustomInvoiceModule } from './modules/custom-invoice/custom-invoice.module';
import { PolicyModule } from './modules/policy/policy.module';
import { DisputeModule } from './modules/dispute/dispute.module';
import { AdminModule } from './modules/admin/admin.module';
import { RefundModule } from './modules/refund/refund.module';

@Module({
  imports: [
    AuthModule,
    UserModule,
    ProductModule,
    VariantModule,
    SubCategoryModule,
    CategoryModule,
    OrderModule,
    PaymentModule,
    ShipmentModule,
    ReviewModule,
    CartModule,
    WishlistModule,
    ShopModule,
    // Load environment variables
    ConfigModule.forRoot({ isGlobal: true }),
    // use async config for MongoDB
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>('MONGO_URI'),
      }),
    }),

    WebsocketModule,
    StripeModule,
    DashboardModule,
    ProductDashboardModule,
    SellerDashboardModule,
    ViewModule,
    RfqModule,
    CustomInvoiceModule,
    PolicyModule,
    DisputeModule,
    AdminModule,
    RefundModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
