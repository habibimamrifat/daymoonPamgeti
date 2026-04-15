import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { View } from './schema/view.schema';
import { Model, Types } from 'mongoose';

@Injectable()
export class ViewService {
  constructor(
    @InjectModel(View.name) private readonly viewModel: Model<View>,
  ) {}

  async trackProductView(productId: string, userId?: string) {
    const update: {
      $inc: { totalViews: number };
      $addToSet?: { uniqueViews: string };
    } = { $inc: { totalViews: 1 } };

    if (userId) {
      update.$addToSet = { uniqueViews: userId }; // ensures uniqueness
    }

    await this.viewModel.findOneAndUpdate(
      { product: new Types.ObjectId(productId) },
      update,
      { upsert: true, new: true }, // create if not exists
    );
  }
}
