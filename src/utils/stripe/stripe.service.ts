import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { randomUUID } from 'crypto';
import { Model } from 'mongoose';
import { Order, OrderDocument } from 'src/modules/order/schema/order.schema';
import Stripe from 'stripe';

@Injectable()
export class StripeService {
  private stripe: Stripe;

  constructor(
    // private config: ConfigService,
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
  ) {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);
  }

  get client() {
    return this.stripe;
  }

  async createExpressAccount(email: string, country = 'US') {
    return this.stripe.accounts.create({
      type: 'express',
      country,
      email,
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
    });
  }

  async createAccountLink(
    accountId: string,
    refreshUrl: string,
    returnUrl: string,
  ) {
    return this.stripe.accountLinks.create({
      account: accountId,
      refresh_url: refreshUrl,
      return_url: returnUrl,
      type: 'account_onboarding',
    });
  }

  async createPaymentIntent(params: {
    orderId: string;
    buyerId: string;
    sellerId: string;
    amount: number;
    currency: string;
  }) {
    const pi = await this.client.paymentIntents.create(
      {
        amount: params.amount,
        currency: params.currency,
        automatic_payment_methods: { enabled: true },
        metadata: {
          orderId: params.orderId,
          buyerId: params.buyerId,
          sellerId: params.sellerId,
        },
      },
      {
        idempotencyKey: `pi_${params.orderId}_${randomUUID()}`,
      },
    );

    await this.orderModel.findOneAndUpdate(
      { _id: params.orderId },
      {
        buyerId: params.buyerId,
        shopId: params.sellerId,
        totalAmount: params.amount,
        paymentId: pi.id,
        status: 'pending',
      },
    );

    return { clientSecret: pi.client_secret };
  }
}
