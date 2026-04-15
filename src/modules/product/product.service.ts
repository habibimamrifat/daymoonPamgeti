/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateProductDto } from './dto/create-product.dto';
import { Product } from './schema/product.schema';
import { AuthUser } from '../auth/jwt.strategy';
import { Role } from '../user/schemas/user.schema';
import { Category } from '../category/schema/category.schema';
import { SubCategory } from '../sub-category/schema/sub-category.schema';
import { Wishlist } from '../wishlist/schema/wishlist.schema';
import { View } from '../view/schema/view.schema';
import { Order } from '../order/schema/order.schema';

@Injectable()
export class ProductService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<Product>,
    @InjectModel(Order.name) private orderModel: Model<Order>,
    @InjectModel('User') private userModel: Model<any>,
    @InjectModel(Category.name) private categoryModel: Model<Category>,
    @InjectModel(SubCategory.name) private subCategoryModel: Model<SubCategory>,
    @InjectModel(Wishlist.name) private wishlistModel: Model<Wishlist>,
    @InjectModel(View.name) private viewModel: Model<View>,
  ) {}

  async create(dto: CreateProductDto, sellerId: string) {
    try {
      const category = await this.categoryModel.findById(dto.categoryId);
      if (!category) throw new NotFoundException('Invalid categoryId');

      const subCategory = await this.subCategoryModel.findById(
        dto.subCategoryId,
      );
      if (!subCategory) throw new NotFoundException('Invalid subCategoryId');

      const tags = [...dto.tags!, category.name, subCategory.name];

      const product = new this.productModel({
        ...dto,
        tags,
        categoryId: new Types.ObjectId(dto.categoryId),
        subCategoryId: new Types.ObjectId(dto.subCategoryId),
        sellerId: new Types.ObjectId(sellerId),
      });

      const view = await this.viewModel.create({
        product: product._id,
        uniqueViews: [],
        totalViews: 0,
      });

      product.views = view._id as Types.ObjectId;

      return await this.productModel.create(product);
    } catch (error) {
      console.log(error);
    }
  }

  async findByName(name: string) {
    return this.productModel.findOne({ name });
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    subCategoryId?: string,
    search?: string,
    categoryId?: string,
    userId?: string,
    sellerId?: string,
    // attributes?: Record<string, string[]>,
  ) {
    const skip = (page - 1) * limit;
    // ✅ Build dynamic filter
    const filter: any = {};

    if (subCategoryId) {
      filter.subCategoryId = new Types.ObjectId(subCategoryId);
    }

    if (categoryId) {
      filter.categoryId = new Types.ObjectId(categoryId);
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } }, // Product name
        { tags: { $regex: search, $options: 'i' } }, // Tags array
      ];
    }

    if (sellerId) {
      filter.sellerId = new Types.ObjectId(sellerId);
    }

    // ✅ Attribute filter (user-selected)
    // if (attributes && Object.keys(attributes).length > 0) {
    //   filter.variantIds = {
    //     $elemMatch: {
    //       attributes: {
    //         $all: Object.entries(attributes).map(([key, values]) => ({
    //           $elemMatch: { key, value: { $in: values } },
    //         })),
    //       },
    //     },
    //   };
    // }

    // console.log(JSON.stringify(filter), 'final filter');

    const [products, total] = await Promise.all([
      this.productModel
        // .find(filter)
        .find(filter)
        .sort({ createdAt: -1 })
        .populate('categoryId')
        .populate('subCategoryId')
        .populate('variantIds')
        .lean()
        .skip(skip)
        .limit(limit)
        .exec(),

      this.productModel.countDocuments(filter),
    ]);

    const wishlistIds = await this.getWishlistsOfUser(userId!);

    const filters: Record<string, Set<string>> = {};

    // Collect unique attribute values from variants
    for (const product of products) {
      for (const variant of product.variantIds as any) {
        for (const attr of variant.attributes) {
          if (!filters[attr.key]) {
            filters[attr.key] = new Set();
          }
          filters[attr.key].add(attr.value);
        }
      }
    }

    // Convert sets → arrays for response
    const formattedFilters = Object.keys(filters).map((key) => ({
      [key]: Array.from(filters[key]),
    }));

    return {
      data: products.map((p: Product) => ({
        ...p,
        isWished: wishlistIds.has((p._id as string).toString()),
      })),
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      filters: formattedFilters,
    };
  }

  // async findOne(id: string) {
  //   const product = await this.productModel
  //     .findById(id)
  //     .populate('categoryId')
  //     .populate('subCategoryId')
  //     .populate({ path: 'variantIds', model: 'Variant' })
  //     .populate({ path: 'reviewIds', model: 'Review' }).lean()
  //     .exec();
  //   if (!product) throw new NotFoundException('Product not found');

  //   const result = await this.orderModel.aggregate([
  //     { $unwind: '$products' }, // flatten products array
  //     { $match: { 'products.productId': product._id } }, // filter by product
  //     {
  //       $group: {
  //         _id: '$products.productId',
  //         totalUnits: { $sum: '$products.quantity' },
  //       },
  //     },
  //   ]);

  //   const unitSold = result.length > 0 ? result[0].totalUnits : 0;

  //   return { unitSold, ...product };
  // }

  //   private async getProductGraphData(productId: Types.ObjectId) {
  //   const today = new Date();
  //   const lastYear = new Date();
  //   lastYear.setFullYear(today.getFullYear() - 1);

  //   const graphRaw = await this.orderModel.aggregate([
  //     { $match: { "products.productId": productId, createdAt: { $gte: lastYear } } },
  //     { $unwind: "$products" },
  //     { $match: { "products.productId": productId } },
  //     {
  //       $group: {
  //         _id: {
  //           date: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
  //           variantId: "$products.variantId",
  //         },
  //         unitsSoldToday: { $sum: "$products.quantity" },
  //         amountSoldToday: { $sum: "$products.totalPrice" },
  //       },
  //     },
  //     {
  //       $group: {
  //         _id: "$_id.date",
  //         totalSoldAmount: { $sum: "$amountSoldToday" },
  //         variants: {
  //           $push: {
  //             variantId: "$_id.variantId",
  //             unitsSoldToday: "$unitsSoldToday",
  //             amountSoldToday: "$amountSoldToday",
  //           },
  //         },
  //       },
  //     },
  //     { $sort: { _id: 1 } }, // sort by date
  //   ]);

  //   // Reshape for frontend graph consumption
  //   return graphRaw.map(item => ({
  //     date: item._id,
  //     totalSoldAmount: item.totalSoldAmount,
  //     variantSoldToday: item.variants,
  //   }));
  // }

  private async getProductGraphData(productId: Types.ObjectId) {
    const today = new Date();
    const lastYear = new Date();
    lastYear.setFullYear(today.getFullYear() - 1);

    const graphRaw = await this.orderModel.aggregate([
      {
        $match: {
          'products.productId': productId,
          createdAt: { $gte: lastYear },
        },
      },
      { $unwind: '$products' },
      { $match: { 'products.productId': productId } },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            variantId: '$products.variantId',
            month: { $dateToString: { format: '%m', date: '$createdAt' } },
            year: { $dateToString: { format: '%Y', date: '$createdAt' } },
          },
          unitsSoldToday: { $sum: '$products.quantity' },
          amountSoldToday: { $sum: '$products.totalPrice' },
        },
      },
      {
        $group: {
          _id: {
            date: '$_id.date',
            month: '$_id.month',
            year: '$_id.year',
          },
          totalSoldAmount: { $sum: '$amountSoldToday' },
          variants: {
            $push: {
              variantId: '$_id.variantId',
              unitsSoldToday: '$unitsSoldToday',
              amountSoldToday: '$amountSoldToday',
            },
          },
        },
      },
      { $sort: { '_id.date': 1 } },
    ]);

    // Month names
    const monthNames = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];

    // Build { month: [dailyData...] } structure
    const monthMap: Record<string, any[]> = {};

    graphRaw.forEach((item) => {
      const monthIndex = parseInt(item._id.month, 10) - 1;
      const monthName = monthNames[monthIndex];
      if (!monthMap[monthName]) {
        monthMap[monthName] = [];
      }
      monthMap[monthName].push({
        date: item._id.date,
        totalSoldAmount: item.totalSoldAmount,
        variantSoldToday: item.variants,
      });
    });

    // Convert to array of objects
    const graphData = Object.keys(monthMap).map((month) => ({
      [month]: monthMap[month],
    }));

    return { graphData };
  }

  async findOne(id: string, userId?: string) {
    const product = await this.productModel
      .findById(id)
      .populate('categoryId')
      .populate('subCategoryId sellerId')
      .populate('sellerId')
      .populate({ path: 'variantIds', model: 'Variant' })
      .populate({
        path: 'reviewIds',
        model: 'Review',
        populate: {
          path: 'userId',
          model: 'User',
        },
      })
      .lean()
      .exec();

    if (!product) throw new NotFoundException('Product not found');

    // --- Variant Level Aggregation ---
    const variantStats = await this.orderModel.aggregate([
      { $unwind: '$products' },
      { $match: { 'products.productId': product._id } },
      {
        $group: {
          _id: '$products.variantId',
          totalUnitsSold: { $sum: '$products.quantity' },
          totalRevenue: { $sum: '$products.totalPrice' },
        },
      },
      {
        $lookup: {
          from: 'variants',
          localField: '_id',
          foreignField: '_id',
          as: 'variant',
        },
      },
      { $unwind: '$variant' },
      {
        $project: {
          variantId: '$_id',
          totalUnitsSold: 1,
          totalRevenue: 1,
          expectedRevenue: {
            $multiply: ['$totalUnitsSold', '$variant.pricePerUnit'],
          },
          difference: {
            $subtract: [
              { $multiply: ['$totalUnitsSold', '$variant.pricePerUnit'] },
              '$totalRevenue',
            ],
          },
          pricePerUnit: '$variant.pricePerUnit',
        },
      },
    ]);

    // --- Totals ---
    const totalUnitsSold = variantStats.reduce(
      (sum, v) => sum + v.totalUnitsSold,
      0,
    );
    const totalRevenue = variantStats.reduce(
      (sum, v) => sum + v.totalRevenue,
      0,
    );

    const wishlistIds = await this.getWishlistsOfUser(userId!);
    // --- Graph Data (last 1 year) ---
    const graphData = await this.getProductGraphData(new Types.ObjectId(id));

    return {
      ...product,
      isWished: wishlistIds.has(id.toString()),
      sales: {
        totalUnitsSold,
        totalRevenue,
        variantsSold: variantStats,
      },
      ...graphData,
    };
  }

  async findBestSellingProducts(sellerId: Types.ObjectId) {
    // 1. Find seller's shopId
    const seller = await this.userModel.findById(sellerId).select('shopId');
    if (!seller || !seller.shopId) {
      throw new NotFoundException('Seller or Shop not found');
    }

    // const shopId = seller.shopId;
    const shopId = sellerId;

    // 2. Aggregate orders for this shop
    const bestSellers = await this.orderModel.aggregate([
      { $match: { shopId: shopId } }, // filter orders by shop
      { $unwind: '$products' }, // expand products array
      {
        $group: {
          _id: '$products.productId',
          totalUnitsSold: { $sum: '$products.quantity' },
          totalRevenue: { $sum: '$products.totalPrice' },
        },
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product',
        },
      },
      { $unwind: '$product' },
      {
        $project: {
          _id: 0,
          productId: '$_id',
          name: '$product.name',
          totalUnitsSold: 1,
          totalRevenue: 1,
        },
      },
      { $sort: { totalUnitsSold: -1 } }, // sort by units sold desc
      { $limit: 3 }, // top 3
    ]);

    return bestSellers;
  }

  async findBySeller(user: AuthUser, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    let filter = {};
    if ((user.role as Role) !== Role.Admin) {
      // Only seller's products
      filter = { sellerId: new Types.ObjectId(user.userId) };
    }

    const [products, total] = await Promise.all([
      this.productModel
        .find(filter)
        .populate('categoryId')
        .populate('subCategoryId')
        .populate({
          path: 'variantIds', // important
          model: 'Variant', // explicitly specify model
        })
        .sort({ createdAt: -1, _id: -1 })
        .lean()
        .skip(skip)
        .limit(limit)
        .exec(),
      this.productModel.countDocuments(filter),
    ]);

    const productsWithInventory = products.map((product) => {
      const totalQuantity = product.variantIds.reduce(
        (sum: number, variant: any) => sum + (variant.totalQuantity || 0),
        0,
      );

      return {
        product: product.name,
        left: totalQuantity,
      };
    });

    const bestSellingProductList = await this.findBestSellingProducts(
      new Types.ObjectId(user.userId),
    );

    return {
      data: products,
      productsWithInventory,
      bestSellingProduct: bestSellingProductList,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async update(user: AuthUser, id: string, dto: Partial<CreateProductDto>) {
    const product = await this.productModel.findById(id);
    if (!product) throw new NotFoundException('Product not found');

    // Admin can update any product, Seller only their own
    if (
      (user.role as Role) !== Role.Admin &&
      product.sellerId.toString() !== user.userId
    ) {
      throw new ForbiddenException('You cannot update this product');
    }

    return this.productModel.findByIdAndUpdate(id, dto, { new: true });
  }

  async remove(user: AuthUser, id: string) {
    const product = await this.productModel.findById(id);
    if (!product) throw new NotFoundException('Product not found');

    if (
      (user.role as Role) !== Role.Admin &&
      product.sellerId.toString() !== user.userId
    ) {
      throw new ForbiddenException('You cannot delete this product');
    }

    return this.productModel.findByIdAndDelete(id);
  }

  // Get wishlists array of particular user
  async getWishlistsOfUser(userId: string) {
    const wishlist = await this.wishlistModel.findOne({
      userId: new Types.ObjectId(userId),
    });

    const wishlistIds = new Set(
      wishlist?.items.map((w) => w.productId.toString()),
    );

    return wishlistIds;
  }
}
