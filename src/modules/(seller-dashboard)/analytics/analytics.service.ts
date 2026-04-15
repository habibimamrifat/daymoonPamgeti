import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Order } from 'src/modules/order/schema/order.schema';
import { Shop } from 'src/modules/user/schemas/shop.schema';
import { DashboardService } from '../dashboard/dashboard.service';
import { SeleTrends } from './types';
import { User } from 'src/modules/user/schemas/user.schema';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<Order>,
    @InjectModel(Shop.name) private shopModel: Model<Shop>,
    @InjectModel(User.name) private userModel: Model<User>,
    // @InjectModel(Category.name) private categoryModel: Model<Category>,
    private readonly dashboardService: DashboardService,
  ) {}

  async get(shopId: string) {
    const { orders } = await this.isShopAndOrder(shopId);

    // Calculate the total revenue
    const revenue = this.getRevenue(orders);
    const completedOrder = await this.dashboardService.statusSeeker(
      orders,
      'delivered',
    );
    const avgOrderValue = this.getAvgOrderValue(revenue, completedOrder.length);

    return {
      totalRevenue: {
        revenue,
        growth: 0,
        decline: 0,
      },
      totalOrders: {
        orderCount: orders.length,
        growth: 0,
        decline: 0,
      },
      averageOrderValue: {
        avgOrderValue,
        growth: 0,
        decline: 0,
      },
      productsSold: {
        completeOrder: completedOrder.length,
        growth: 0,
        decline: 0,
      },
    };
  }

  async salesTrends(shopId: string, options: SeleTrends) {
    const { orders } = await this.isShopAndOrder(shopId);

    // Filter orders based on the `from` and `to` dates if provided
    const filteredOrders = this.filterOrdersByDate(orders, options);

    // Calculate revenue from filtered orders
    const revenue = this.getRevenue(filteredOrders);

    return {
      revenue,
      orders: filteredOrders.length,
      metadata: {
        from: options?.from?.toISOString() ?? '',
        to: options?.to?.toISOString() ?? '',
      },
    };
  }
  // async sellsByCategory(shopId: string) {
  //   try {
  //     // Get all categories
  //     const categories = await this.categoryModel.find();

  //     // Get all orders for the given shop
  //     const { orders } = await this.isShopAndOrder(shopId);

  //     const categorySales = categories.map((category) => {
  //       // Filter orders that belong to the current category
  //       const categoryOrders = orders.filter((order) =>
  //         order.products.some((item)=> item.productId === category.)
  //         // order.some(
  //         //   (item) => item.categoryId.toString() === category._id.toString(),
  //         // ),
  //       );

  //       // Calculate total sales for the category
  //       const totalSales = categoryOrders.reduce((total, order) => {
  //         if (order.status === 'completed') {
  //           total += order.totalAmount;
  //         }
  //         return total;
  //       }, 0);

  //       return {
  //         categoryName: category.name,
  //         totalSales,
  //       };
  //     });

  //     // Step 4: Return the sales data for each category
  //     return categorySales;
  //   } catch (err) {
  //     return err;
  //   }
  // }

  private getRevenue(orders: Order[]): number {
    return orders.reduce((total, order) => {
      if (order.status === 'delivered') {
        total += order.totalAmount;
      }
      return total;
    }, 0);
  }

  private getAvgOrderValue(
    totalRevenue: number,
    completedOrderCount: number,
  ): number {
    return completedOrderCount > 0 ? totalRevenue / completedOrderCount : 0;
  }

  private async isShopAndOrder(shopId: string) {
    const shop = await this.userModel.findById(shopId);
    if (!shop) throw new NotFoundException('Shop not found with that shopId');

    const orders = await this.orderModel
      .find({ shopId: new Types.ObjectId(shopId) })
      .sort({ createdAt: -1 });
    return { shop, orders };
  }

  private filterOrdersByDate(orders: Order[], options: SeleTrends): Order[] {
    return orders.filter((order) => {
      if (!order.createdAt)
        throw new NotFoundException('Order created time not found!');
      const createdAt = order.createdAt;
      const isAfterFrom = options.from ? createdAt >= options.from : true;
      const isBeforeTo = options.to ? createdAt <= options.to : true;
      return isAfterFrom && isBeforeTo;
    });
  }
}
