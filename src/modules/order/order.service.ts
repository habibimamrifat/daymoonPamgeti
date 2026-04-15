/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Order, OrderDocument } from './schema/order.schema';
import { CreateOrderDto } from './dto/create-order.dto';
import { Product } from '../product/schema/product.schema';
import { Variant } from '../variant/schema/variant.schema';

@Injectable()
export class OrderService {
  constructor(
    @InjectModel(Variant.name) private variantModel: Model<Variant>,
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectModel(Product.name) private productModel: Model<Product>,
  ) {}

  async create(createOrderDto: CreateOrderDto) {
    try {
      const { products } = createOrderDto;

      // Fetch all products once
      const variantIds = products.map((p) => p.variantId);
      const variantDocs = await this.variantModel.find({
        _id: { $in: variantIds },
      });
      const variantMap = new Map(
        variantDocs.map((v: any) => [v._id.toString(), v]),
      );

      const productsWithPrices = products.map((p) => {
        const variant = variantMap.get(p.variantId.toString());
        if (!variant) {
          throw new NotFoundException(`Variant ${p.variantId} not found`);
        }

        const qty = Number(p.quantity || 1);
        let unitPrice = Number(variant.pricePerUnit ?? 0);
        if (Array.isArray(variant.priceTiers) && variant.priceTiers.length) {
          // Try exact tier match
          const exactTier = variant.priceTiers.find(
            (t: any) => qty >= t.minQty && qty <= t.maxQty,
          );
          if (exactTier) {
            unitPrice = Number(exactTier.price);
          } else {
            // fallback: pick highest minQty <= qty (use last applicable tier)
            const applicable = [...variant.priceTiers]
              .sort((a: any, b: any) => a.minQty - b.minQty)
              .reverse()
              .find((t: any) => qty >= t.minQty);
            if (applicable) unitPrice = Number(applicable.price);
          }
        }

        const totalPrice = unitPrice * qty;
        return { ...p, unitPrice, totalPrice };
      });

      // Fetch product docs to determine seller/shop for grouping
      const productIds = productsWithPrices.map((p) => p.productId);
      const productDocs = await this.productModel
        .find({ _id: { $in: productIds } }, '_id sellerId')
        .lean()
        .exec();
      const productSellerMap = new Map(
        productDocs.map((pd: any) => [
          pd._id.toString(),
          pd.sellerId?.toString(),
        ]),
      );

      // Group by seller and build orders per shop
      const groupedBySeller: Record<string, typeof productsWithPrices> = {};
      for (const p of productsWithPrices) {
        const sellerId = productSellerMap.get(p.productId.toString());
        if (!sellerId) continue;
        if (!groupedBySeller[sellerId]) groupedBySeller[sellerId] = [];
        groupedBySeller[sellerId].push(p);
      }

      const ordersData = Object.entries(groupedBySeller).map(
        ([shopId, items]) => {
          const subTotal = items.reduce(
            (sum, it) => sum + (it.totalPrice || 0),
            0,
          );
          const platformFee = (subTotal * 3) / 100;

          return {
            ...createOrderDto,
            shopId: new Types.ObjectId(shopId),
            products: items,
            subTotal,
            platformFee,
            totalAmount: subTotal + platformFee,
          };
        },
      );

      const orders = await this.orderModel.insertMany(ordersData);
      return orders;
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async findAll(): Promise<Order[]> {
    const orders = await this.orderModel
      .find()
      .populate('paymentId shopId buyerId products.productId cartId')
      .populate({
        path: 'customInvoiceIds',
        model: 'CustomInvoice',
      })
      .exec();

    return orders;
  }

  async findAllOrdersBySeller(
    shopId: string,
    orderStatus?: string,
  ): Promise<Order[]> {
    const filter: any = {
      shopId: { $in: [new Types.ObjectId(shopId)] }, // check inside array
    };

    if (orderStatus) {
      filter.status = orderStatus;
    }

    // Find products by the seller
    const orders = await this.orderModel
      .find(filter)
      .populate('paymentId buyerId products.productId cartId')
      .populate({
        path: 'customInvoiceIds',
        model: 'CustomInvoice',
      })
      .exec();

    return orders;
  }

  async findAllOrdersByBuyer(buyerId: string) {
    // Find products by the seller
    const orders = await this.orderModel
      .find({ buyerId })
      .populate('paymentId shopId buyerId products.productId cartId')
      .populate({
        path: 'customInvoiceIds',
        model: 'CustomInvoice',
      })
      .exec();

    const stats = await this.orderModel.aggregate([
      {
        $match: { buyerId: buyerId }, // filter by buyerId
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    // build response
    return {
      stats: {
        totalOrders: orders.length,
        pending: stats.find((s) => s._id === 'pending')?.count || 0,
        completed: stats.find((s) => s._id === 'delivered')?.count || 0,
        cancelled: stats.find((s) => s._id === 'cancelled')?.count || 0,
      },
      orders,
    };
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.orderModel
      .findById(id)
      .populate('paymentId shopId buyerId products.productId cartId')
      .populate({
        path: 'customInvoiceIds',
        model: 'CustomInvoice',
      });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }
}
