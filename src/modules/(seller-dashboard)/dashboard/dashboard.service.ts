/* eslint-disable @typescript-eslint/require-await */
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  CreateOrderDto,
  orderStatus,
} from 'src/modules/order/dto/create-order.dto';
import { Order } from 'src/modules/order/schema/order.schema';
import { Product } from 'src/modules/product/schema/product.schema';
// import { Shop } from 'src/modules/user/schemas/shop.schema';
import { User } from 'src/modules/user/schemas/user.schema';

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<Product>,
    @InjectModel(Order.name) private orderModel: Model<Order>,
    @InjectModel(User.name) private userModel: Model<User>,
    // @InjectModel(Shop.name) private shopModel: Model<Shop>,
  ) {}

  /**
   *  update order for all kind of
   */
  async updateOrder(
    orderId: string,
    shopId: string,
    input: Partial<CreateOrderDto>,
  ) {
    try {
      const shop = await this.userModel.findById(shopId);
      if (!shop)
        throw new NotFoundException('Order not found with that Shop Id');

      const order = await this.orderModel.findById(orderId);
      if (!order)
        throw new NotFoundException('Order not found with that Order Id');

      if (input.status) {
        if (!orderStatus.includes(input.status))
          throw new BadRequestException(
            `Order status must need to be match with our status ${input.status}`,
          );
      }

      // update order
      const updatedOrder = await this.orderModel.findByIdAndUpdate(
        orderId,
        {
          ...input,
        },
        {
          returnDocument: 'after',
        },
      );
      return updatedOrder;
    } catch (error: any) {
      console.log(error);
      throw error;
    }
  }

  // Get shop dashboard data
  async getShopDashboard(shopId: string) {
    const orders = await this.orderModel
      .find({ shopId })
      .populate('paymentId')
      .exec();
    const totalRevenue = orders.reduce(
      (sum, order) => sum + order.totalAmount,
      0,
    );

    const products = await this.productModel
      .find({
        sellerId: new Types.ObjectId(shopId),
      })
      .populate('reviewIds');

    const reviews = products.map((product) => product.reviewIds).flat();
    const pendingOrder = await this.statusSeeker(orders, 'pending');
    const processingOrder = await this.statusSeeker(orders, 'processing');
    const returnOrder = await this.statusSeeker(orders, 'out_for_delivery');
    // TODO: need to add return order status

    return {
      stats: {
        totalOrders: orders.length,
        totalRevenue,
        totalListings: products.length,
      },
      recentOrders: pendingOrder.slice(0, 5),
      reviews,
      pendingShipment: {
        totalOrder: pendingOrder.length,
        groth: 0,
        down: 0,
      },
      returnOrder: {
        totalOrder: returnOrder.length,
        groth: 0,
        down: 0,
      },
      processingOrder: {
        totalOrder: processingOrder.length,
        groth: 0,
        down: 0,
      },
      allOrders: orders,
    };
  }
  public async statusSeeker(
    orders: Order[],
    status: (typeof orderStatus)[number],
  ): Promise<Order[]> {
    return orders.filter((order) => order.status === status);
  }
}
