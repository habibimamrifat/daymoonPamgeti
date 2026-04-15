import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Review, ReviewDocument } from './schema/review.schema';
import { CreateReviewDto } from './dto/create-review.dto';
import { Product } from '../product/schema/product.schema';
import { UpdateReviewDto } from './dto/update-review.dto';
import { CreateShopReviewDto } from './dto/review-shop.dto';
import { ShopReview } from './schema/shop-review.schema';
import { Shop } from '../user/schemas/shop.schema';
import { Order } from '../order/schema/order.schema';

@Injectable()
export class ReviewService {
  constructor(
    @InjectModel(Review.name) private reviewModel: Model<ReviewDocument>,
    @InjectModel(ShopReview.name) private shopReviewModel: Model<ShopReview>,
    @InjectModel(Order.name) private orderModel: Model<Order>,
    @InjectModel(Shop.name) private shopModel: Model<Shop>,
    @InjectModel(Product.name) private productModel: Model<Product>,
  ) {}

  async create(userId: string, dto: CreateReviewDto): Promise<Review> {
    // Verify product exists
    const product = await this.productModel.findById(dto.productId);
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Create the review
    const review = new this.reviewModel({
      ...dto,
      userId: new Types.ObjectId(userId),
    });
    const savedReview = await review.save();

    // Push the review ID to the Product's reviewIds array
    await this.productModel.findByIdAndUpdate(
      dto.productId,
      {
        $push: {
          reviewIds: savedReview._id,
        },
      },
      { new: true },
    );

    await this.orderModel.findByIdAndUpdate(dto.orderId, {
      $set: { isReview: true },
    });

    return savedReview;
  }

  // Creating Shop review
  async createShopReview(dto: CreateShopReviewDto, reviewerId: string) {
    // Verify shop exists
    const shop = await this.shopModel.findById(dto.shopId);
    if (!shop) {
      throw new NotFoundException('Shop not found');
    }

    const shopReview = new this.shopReviewModel({
      shopId: new Types.ObjectId(dto.shopId),
      reviewerId: new Types.ObjectId(reviewerId),
      rating: dto.rating,
      comment: dto.comment,
    });

    shop.ratingIds?.push(shopReview._id);
    await shop.save();

    return shopReview.save();
  }

  async findAll() {
    return this.reviewModel
      .find()
      .populate('userId', 'name email')
      .populate('productId', 'name')
      .exec();
  }

  async findByProduct(productId: string): Promise<Review[]> {
    return this.reviewModel
      .find({ productId: new Types.ObjectId(productId) })
      .populate('userId', 'name email')
      .exec();
  }

  async findOne(reviewId: string): Promise<Review> {
    const review = await this.reviewModel
      .findById(reviewId)
      .populate('userId', 'name email')
      .populate('productId', 'name')
      .exec();

    if (!review) throw new NotFoundException('Review not found');
    return review;
  }

  async update(
    userId: string,
    reviewId: string,
    dto: UpdateReviewDto,
    isAdmin: boolean = true,
  ): Promise<Review> {
    const review = await this.reviewModel.findById(reviewId);
    if (!review) throw new NotFoundException('Review not found');

    let reviewUserId: string;
    if (typeof review.userId === 'object' && review.userId._id) {
      reviewUserId = review.userId._id.toString();
    } else {
      reviewUserId = review.userId.toString();
    }

    // Only admin or owner can update
    if (!isAdmin && reviewUserId !== userId) {
      throw new ForbiddenException('You are not allowed to update this review');
    }

    Object.assign(review, dto);
    return review.save();
  }

  async delete(
    userId: string,
    reviewId: string,
    isAdmin: boolean = false,
  ): Promise<void> {
    const review = await this.reviewModel.findById(reviewId);
    if (!review) throw new NotFoundException('Review not found');

    // Normalize review.userId to string
    let reviewUserId: string;
    if (typeof review.userId === 'object' && review.userId._id) {
      reviewUserId = review.userId._id.toString();
    } else {
      reviewUserId = review.userId.toString();
    }

    // Only admin or owner can delete
    if (!isAdmin && reviewUserId !== userId) {
      throw new ForbiddenException('You are not allowed to delete this review');
    }

    // Remove review reference from product
    await this.productModel.findByIdAndUpdate(
      review.productId,
      { $pull: { reviewIds: review._id } },
      { new: true },
    );

    await review.deleteOne();
  }

  async getReviewByBuyerId(buyerId: string) {
    const reviews = await this.reviewModel
      .find({ userId: new Types.ObjectId(buyerId) })
      .populate('productId')
      .exec();

    return reviews;
  }
}
