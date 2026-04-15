import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Payment } from '../payment/schema/payment.schema';
import { Model } from 'mongoose';
import { Category } from '../category/schema/category.schema';

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(Payment.name) private paymentModel: Model<Payment>,
    @InjectModel(Category.name) private categoryModel: Model<Category>,
  ) {}

  async totalEarning() {
    const succedAmount = await this.paymentModel.find({
      status: 'succeeded',
    });
    const pendingAmount = await this.paymentModel.find({ status: 'pending' });
    const totalSuccedAmount = succedAmount.reduce(
      (acc, payment) => acc + payment.amount,
      0,
    );
    const totalPendingAmount = pendingAmount.reduce(
      (acc, payment) => acc + payment.amount,
      0,
    );
    const total = totalSuccedAmount + totalPendingAmount;
    const availableBalance = total - totalPendingAmount;
    return {
      totalEarning: total,
      totalPendingAmount: totalPendingAmount,
      availableBalance: availableBalance,
    };
  }

  async categoriesData() {
    const data = await this.categoryModel.find();

    // Group by name
    const grouped = {};
    data.forEach((item) => {
      grouped[item.name] = (grouped[item.name] || 0) + 1;
    });

    const uniqueNames = Object.keys(grouped);
    const totalUnique = uniqueNames.length;

    const result = uniqueNames.map((name) => ({
      name,
      percentage: parseFloat(((1 / totalUnique) * 100).toFixed(2)),
    }));

    return result;
  }

  async totalEarningRevenue() {
    const data = await this.paymentModel.find();

    const revenueByDate = {};

    data.forEach((item) => {
      if (item.status === 'completed') {
        const createdAt = item.get('createdAt');
        const date =
          createdAt instanceof Date
            ? createdAt.toISOString().split('T')[0]
            : '';
        // Extract date in YYYY-MM-DD format
        if (!revenueByDate[date]) {
          revenueByDate[date] = 0;
        }
        revenueByDate[date] += item.amount;
      }
    });
    const result = Object.keys(revenueByDate).map((date) => ({
      date,
      revenue: revenueByDate[date],
    }));
    return { result, data };
  }
}
//
