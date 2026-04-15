import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Wishlist } from './schema/wishlist.schema';
import { AddToWishlistDto } from './dto/add-to-wishlist.dto';

@Injectable()
export class WishlistService {
  constructor(
    @InjectModel(Wishlist.name) private wishlistModel: Model<Wishlist>,
  ) {}

  async addToWishlist(userId: string, dto: AddToWishlistDto) {
    const wishlist = await this.wishlistModel.findOne({
      userId: new Types.ObjectId(userId),
    });

    // If wishlist exists, check if item already added
    if (wishlist) {
      const exists = wishlist.items.some(
        (item) =>
          item.productId.toString() === dto.productId &&
          (dto.variantId ? item.variantId?.toString() === dto.variantId : true),
      );

      if (exists) {
        throw new ConflictException('Item already exists in wishlist');
      }
    }

    // Otherwise, add new item
    const updatedWishlist = await this.wishlistModel
      .findOneAndUpdate(
        { userId: new Types.ObjectId(userId) },
        {
          $addToSet: {
            items: { productId: dto.productId, variantId: dto.variantId },
          },
        },
        { upsert: true, new: true },
      )
      .populate('items.productId items.variantId');

    return updatedWishlist;
  }

  async removeFromWishlist(
    userId: string,
    productId: string,
    variantId?: string,
  ) {
    const pullItem: { productId: Types.ObjectId; variantId?: Types.ObjectId } =
      {
        productId: new Types.ObjectId(productId),
      };

    if (variantId) {
      pullItem.variantId = new Types.ObjectId(variantId);
    }

    return this.wishlistModel.findOneAndUpdate(
      { userId: new Types.ObjectId(userId) },
      { $pull: { items: pullItem } },
      { new: true },
    );
  }

  async getWishlist(userId: string) {
    return this.wishlistModel
      .findOne({ userId: new Types.ObjectId(userId) })
      .populate('items.productId items.variantId');
  }
}
