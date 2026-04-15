import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Shop } from '../user/schemas/shop.schema';
import { FavoriteShop } from './schema/favouriteShop.schema';
import { OrderService } from '../order/order.service';
import { ProductService } from '../product/product.service';
import { Product } from '../product/schema/product.schema';

@Injectable()
export class ShopService {
  constructor(
    @InjectModel(Shop.name) private shopModel: Model<Shop>,
    @InjectModel(Product.name) private productModel: Model<Product>,
    // @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(FavoriteShop.name)
    private favoriteShopModel: Model<FavoriteShop>,
    private readonly orderService: OrderService,
    private readonly productService: ProductService,
  ) {}

  // Get all shops where the owner is a seller
  async getAllSellerShops(): Promise<Shop[]> {
    return this.shopModel
      .find()
      .populate({
        path: 'userId',
        match: { role: 'Seller' },
        select: '_id role',
      })
      .then((shops) => shops.filter((shop) => shop.userId));
  }

  async getSingleShop(shopId: string) {
    const shop = await this.shopModel
      .findById(shopId)
      .populate({
        path: 'ratingIds',
        model: 'ShopReview',
        populate: {
          path: 'reviewerId',
          model: 'User',
        },
      }) 
      .lean();
    if (!shop) throw new NotFoundException('Shop not found with that ID');

    const shopProducts = await this.productModel
      .find({
        sellerId: shop.userId,
      })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('categoryId')
      .populate('subCategoryId')
      .populate('subCategoryId')
      .populate({
        path: 'variantIds',
        model: 'Variant',
      })
      .exec();

    return { ...shop, products: shopProducts };
  }

  // Add a shop to favorites
  async addFavoriteShop(userId: string, shopId: string) {
    let fav = await this.favoriteShopModel.findOne({ userId });

    if (!fav) {
      fav = await this.favoriteShopModel.create({
        userId: new Types.ObjectId(userId),
        items: [new Types.ObjectId(shopId)],
      });
      return fav;
    }

    // Already in favorites
    if (fav.items.some((id) => id.equals(shopId))) {
      return fav;
    }

    fav.items.push(new Types.ObjectId(shopId));
    return fav.save();
  }

  // Remove a shop from favorites
  async removeFavoriteShop(userId: string, shopId: string) {
    const fav = await this.favoriteShopModel.findOne({
      userId: new Types.ObjectId(userId),
    });
    if (!fav) throw new NotFoundException('Favorites not found');

    fav.items = fav.items.filter(
      (id) => !id.equals(new Types.ObjectId(shopId)),
    );
    await fav.save();

    return { message: 'Shop removed from favorites' };
  }

  // Get user's favorite shops
  async getFavoriteShops(userId: string): Promise<Shop[]> {
    const fav = await this.favoriteShopModel
      .findOne({ userId: new Types.ObjectId(userId) })
      .populate<{ items: Shop[] }>('items');

    return fav ? fav.items : [];
  }

  // Get shop dashboard data
  async getShopDashboard(shopId: string) {
    const orders = await this.orderService.findAllOrdersBySeller(shopId);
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

    return {
      stats: {
        totalOrders: orders.length,
        totalRevenue,
        totalListings: products.length,
      },
      recentOrders: orders.slice(0, 5),
      reviews,
    };
  }
}
