/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  BadRequestException,
  Injectable,
  NotFoundException,
  RawBodyRequest,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Payment, PaymentDocument } from './schema/payment.schema';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { Order, OrderDocument } from '../order/schema/order.schema';
import Stripe from 'stripe';
import { Shop } from '../user/schemas/shop.schema';
import { Product } from '../product/schema/product.schema';
import { Cart } from '../cart/schema/cart.schema';
import { Payout } from './schema/payouts.schema';
import { Request } from 'express';
import { CustomInvoice } from '../custom-invoice/schema/invoice.schema';
import { CreateRefundDto } from './dto/create-refund.dto';

@Injectable()
export class PaymentService {
  private stripe: Stripe;

  constructor(
    // private readonly config: ConfigService,
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
    @InjectModel(Payout.name) private payoutModel: Model<Payout>,
    @InjectModel(Shop.name) private shopModel: Model<Shop>,
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectModel(Product.name) private productModel: Model<Product>,
    @InjectModel(Cart.name) private cartModel: Model<Cart>,
    @InjectModel(CustomInvoice.name) private invoiceModel: Model<CustomInvoice>,
  ) {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);
  }

  async create(dto: CreatePaymentDto): Promise<Payment> {
    const payment = new this.paymentModel(dto);
    const savedPayment = await payment.save();
    return savedPayment;
  }

  async findAllBySeller(sellerId: string, limit: number, page: number) {
    page = Math.max(1, Number(page) || 1);
    limit = Math.max(1, Number(limit) || 10);
    const skip = (page - 1) * limit;

    try {
      const filter = { shopOwnerId: sellerId };

      const [sellerInvoices, total] = await Promise.all([
        this.invoiceModel
          .find(filter)
          .populate('orderId buyerId paymentId')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean()
          .exec(),
        this.invoiceModel.countDocuments(filter),
      ]);

      const totalPages = Math.ceil(total / limit);

      return {
        data: sellerInvoices,
        meta: {
          total,
          page,
          limit,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
      };
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async findOne(id: string): Promise<Payment> {
    const payment = await this.paymentModel.findById(id).populate('orderId');
    if (!payment) throw new NotFoundException('Payment not found');
    return payment;
  }

  get client() {
    return this.stripe;
  }

  async onboardSeller(shopId: string, email: string) {
    // 1. Create a connected account for seller
    const account = await this.stripe.accounts.create({
      type: 'express', // Express is easier than Standard
      country: 'US', // Replace with seller's country
      email,
      capabilities: {
        transfers: { requested: true },
      },
      metadata: {
        shopId,
      },
    });

    // 2. Create an onboarding link so seller can complete KYC
    const accountLink = await this.stripe.accountLinks.create({
      account: account.id,
      refresh_url: `http://localhost:5173/onboarding/refresh`,
      return_url: `http://localhost:5173/onboarding/success`,
      type: 'account_onboarding',
    });

    // ⚡ Save account.id (seller’s Stripe account ID) in your DB against shopId
    await this.shopModel.findByIdAndUpdate(shopId, {
      stripeAccountId: account.id,
    });

    return { url: accountLink.url };
  }

  async createCheckoutSession(params: CreatePaymentDto) {
    try {
      const { invoiceId } = params;
      const invoice = await this.invoiceModel.findById(invoiceId);
      const order = await this.orderModel.findById(invoice!.orderId);

      if (!order) throw new NotFoundException('Order not found');
      if (!invoice) throw new NotFoundException('Invoice not found');
      const orderId = order?._id as string;

      // Calculate total (discounted or full)
      const amount = Math.round(invoice.amount * 100);

      const session = await this.stripe.checkout.sessions.create({
        mode: 'payment',
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: params.currency,
              product_data: {
                name: `Order ${orderId}`,
              },
              unit_amount: amount,
            },
            quantity: 1,
          },
        ],
        metadata: {
          buyerId: order.buyerId.toString(),
          orderId: invoice.orderId.toString(),
          invoiceId: invoice._id.toString(),
        },
        success_url: `https://pangeti.com/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `https://pangeti.com/cancel`,
      });

      return { url: session.url, id: session.id };
    } catch (error) {
      console.log(error);
      return error;
    }
  }

  async handleWebhook(req: RawBodyRequest<Request>) {
    const signature = req.headers['stripe-signature'] as string;
    const rawBody = req.rawBody;
    if (!rawBody) {
      throw new BadRequestException('No webhook payload was provided.');
    }
    let event: Stripe.Event;

    try {
      event = this.stripe.webhooks.constructEvent(
        rawBody,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET as string,
      );
    } catch {
      throw new BadRequestException('Invalid Stripe signature');
    }
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const orderId = session.metadata?.orderId;
        const buyerId = session.metadata?.buyerId;
        const invoiceId = session.metadata?.invoiceId;
        const paymentIntentId = session.payment_intent;

        if (!invoiceId || !paymentIntentId || !orderId) {
          console.error('❌ Missing orderId or paymentIntentId in metadata');
          break;
        }

        const order = await this.orderModel
          .findById(orderId)
          .populate('products.productId');
        if (!order) {
          console.error('❌ Order not found in DB:', orderId);
          break;
        }

        // ✅ Save payment record
        const payment = await this.paymentModel.create({
          orderId,
          buyerId,
          amount: session.amount_total! / 100,
          status: 'succeeded',
          method: 'stripe',
          transactionId: paymentIntentId,
        });

        await this.invoiceModel.findByIdAndUpdate(invoiceId, {
          paymentId: payment._id,
          status: 'paid',
        });

        await this.cartModel.updateOne(
          { _id: order.cartId },
          {
            $pull: {
              items: {
                productId: { $in: order.products.map((p) => p.productId) },
              },
            },
          },
        );

        // ✅ Update order with paymentId & status
        order.status = 'placed';
        order.paymentId?.push(payment._id as Types.ObjectId);
        order.paidAmount = (order.paidAmount || 0) + payment.amount;
        order.remainingAmount = order.totalAmount - (order.paidAmount || 0);
        if (order.remainingAmount < 0) order.remainingAmount = 0;
        if (order.remainingAmount === 0) order.status = 'completed';
        await order.save();

        // Send money to sellers
        // Platform keeps 3% fee → distribute rest
        for (const item of order.products) {
          const product: any = item.productId;
          const sellerShop = await this.shopModel.findById(product.sellerId);

          if (!sellerShop?.stripeAccountId) {
            throw new NotFoundException('Seller not onboarded');
          }

          if (sellerShop?.stripeAccountId) {
            const grossAmount = item.totalPrice;
            const sellerAmount = Math.floor(grossAmount! * 0.97 * 100); // deduct 3%

            const transfer = await this.stripe.transfers.create({
              amount: sellerAmount,
              currency: session.currency!,
              destination: sellerShop.stripeAccountId,
              transfer_group: orderId,
            });

            await this.payoutModel.create({
              shopId: sellerShop._id,
              paymentId: payment._id,
              amount: sellerAmount / 100,
              status: 'paid',
              releasedAt: new Date(),
              transactionId: transfer.id,
            });
          }
        }

        // console.log(`✅ Order ${orderId} marked as paid & stock updated`);
        break;
      }

      case 'payment_intent.payment_failed': {
        const pi = event.data.object;
        const orderId = pi.metadata?.orderId;

        if (orderId) {
          await this.orderModel.findByIdAndUpdate(orderId, {
            status: 'cancelled',
          });
          console.log(`⚠️ Order ${orderId} marked as failed`);
        }
        break;
      }

      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    return { received: true, type: event.type };
  }

  async createRefund(dto: CreateRefundDto) {
    const invoiceId = dto.invoiceId;
    const amount = dto?.amount;
    try {
      const invoice = await this.invoiceModel
        .findById(invoiceId)
        .populate('paymentId');

      const payment = invoice?.paymentId as unknown as Payment | null;
      if (!payment)
        throw new NotFoundException('No payment attached to invoice');

      const refund = await this.stripe.refunds.create({
        payment_intent: payment.transactionId,
        amount: (amount ? amount : payment.amount) * 100,
        reason: 'requested_by_customer',
      });

      if (refund.status === 'succeeded') {
        // Update invoice with refund details
        const updatedInvoice = await this.invoiceModel
          .findOneAndUpdate(
            { _id: new Types.ObjectId(invoiceId) },
            {
              $set: {
                isRefunded: true,
                refundId: refund.id,
                refundAmount: invoice?.refundAmount
                  ? (invoice.refundAmount += refund.amount / 100)
                  : refund.amount / 100,
                refundDate: new Date(refund.created * 1000),
                refundReason: refund.reason,
                status: 'refunded', // Update invoice status
              },
            },
            { new: true }, // Return updated document
          )
          .lean();

        if (!updatedInvoice) {
          throw new NotFoundException('Invoice not found after refund');
        }

        // Update related payment document
        await this.paymentModel.findOneAndUpdate(
          { _id: invoice?.paymentId },
          {
            $set: {
              status: 'refunded',
              refundId: refund.id,
              refundAmount: refund.amount / 100,
            },
          },
        );

        return {
          refundId: refund.id,
          amount: refund.amount / 100,
          status: refund.status,
          invoice: updatedInvoice,
        };
      }
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async findByBuyer(buyerId: string, page: number = 1, limit: number = 10) {
    page = Math.max(1, Number(page) || 1);
    limit = Math.max(1, Number(limit) || 10);
    const skip = (page - 1) * limit;

    try {
      const filter = { buyerId };

      const [payments, total, totalSpentAgg, pendingCount] = await Promise.all([
        this.paymentModel
          .find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean()
          .exec(),
        this.paymentModel.countDocuments(filter),
        this.paymentModel.aggregate([
          {
            $match:
              typeof buyerId === 'string'
                ? { buyerId: new Types.ObjectId(buyerId) }
                : { buyerId },
          },
          {
            $group: {
              _id: null,
              totalSpent: { $sum: '$amount' },
            },
          },
        ]),
        this.paymentModel.countDocuments({
          buyerId,
          status: { $in: ['pending'] },
        }),
      ]);

      const totalSpentAggTyped = totalSpentAgg as { totalSpent?: number }[];
      const totalSpent =
        totalSpentAggTyped &&
        totalSpentAggTyped.length > 0 &&
        typeof totalSpentAggTyped[0].totalSpent === 'number'
          ? totalSpentAggTyped[0].totalSpent
          : 0;

      const totalPages = Math.ceil(total / limit);

      return {
        stats: {
          totalSpent,
          pendingPayments: pendingCount,
        },
        data: payments,
        meta: {
          total,
          page,
          limit,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
      };
    } catch (error) {
      console.log(error);
      throw error;
    }
  }
}
