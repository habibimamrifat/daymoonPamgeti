import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
  Request,
  NotFoundException,
  Put,
  ForbiddenException,
  Delete,
} from '@nestjs/common';
import { ReviewService } from './review.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { Review } from './schema/review.schema';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../../common/guard/roles.guard';
import { Roles } from '../../common/decorator/roles.decorator';
import { AuthUser } from '../auth/jwt.strategy';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product } from '../product/schema/product.schema';
import { Role } from '../user/schemas/user.schema';
import { UpdateReviewDto } from './dto/update-review.dto';
import { CreateShopReviewDto } from './dto/review-shop.dto';

@Controller('reviews')
export class ReviewController {
  constructor(
    private readonly reviewService: ReviewService,
    @InjectModel(Product.name) private productModel: Model<Product>,
  ) {}

  // Create a review (only buyers can create reviews)
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Buyer)
  async create(
    @Request() req: { user: AuthUser },
    @Body() createReviewDto: CreateReviewDto,
  ): Promise<Review> {
    // Verify product exists
    const product = await this.productModel.findById(createReviewDto.productId);
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return this.reviewService.create(req.user.userId, createReviewDto);
  }

  // Create shop review (only buyers can create reviews)
  @Post('shop')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Buyer)
  async createShopReview(
    @Body() createShopReviewDto: CreateShopReviewDto,
    @Request() req: { user: AuthUser },
  ) {
    const result = await this.reviewService.createShopReview(
      createShopReviewDto,
      req.user.userId,
    );

    return result;
  }

  // @Get('shop/review/:shopId')
  // async getSingleShopReviews(@Param('shopId') shopId: string) {
  //   const reviews = await this.reviewService.getSingleShopReview(shopId);

  //   return reviews;
  // }

  // Get all reviews (public access, no authentication required)
  @Get()
  async findAll(): Promise<Review[]> {
    return this.reviewService.findAll();
  }

  // Get reviews by product ID (public access, no authentication required)
  @Get('product/:productId')
  async findByProduct(
    @Param('productId') productId: string,
  ): Promise<Review[]> {
    // Verify product exists
    const product = await this.productModel.findById(productId);
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return this.reviewService.findByProduct(productId);
  }

  // Get single review by ID (public access, no authentication required)
  @Get(':reviewId')
  async findOne(@Param('reviewId') reviewId: string): Promise<Review> {
    return this.reviewService.findOne(reviewId);
  }

  // Update a review (only admin or review owner can update)
  @Put(':reviewId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Buyer)
  async update(
    @Request() req: { user: AuthUser },
    @Param('reviewId') reviewId: string,
    @Body() updateReviewDto: UpdateReviewDto,
  ): Promise<Review> {
    const review = await this.reviewService.findOne(reviewId);

    // Handle populated userId or plain ObjectId
    let reviewUserId: string;
    if (typeof review.userId === 'object' && review.userId._id) {
      reviewUserId = review.userId._id.toString();
    } else {
      reviewUserId = review.userId.toString();
    }

    const isReviewOwner = reviewUserId === req.user.userId;

    if (!isReviewOwner && (req.user.role as Role) !== Role.Admin) {
      throw new ForbiddenException(
        'You are not authorized to update this review',
      );
    }

    return this.reviewService.update(
      req.user.userId,
      reviewId,
      updateReviewDto,
    );
  }

  // Delete a review (only admin or review owner can delete)
  @Delete(':reviewId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Buyer)
  async delete(
    @Request() req: { user: AuthUser },
    @Param('reviewId') reviewId: string,
  ): Promise<void> {
    const review = await this.reviewService.findOne(reviewId);

    // Normalize review.userId to string
    let reviewUserId: string;
    if (typeof review.userId === 'object' && review.userId._id) {
      reviewUserId = review.userId._id.toString();
    } else {
      reviewUserId = review.userId.toString();
    }

    const isReviewOwner = reviewUserId === req.user.userId;
    const isAdmin = (req.user.role as Role) !== Role.Admin;

    if (!isReviewOwner && !isAdmin) {
      throw new ForbiddenException(
        'You are not authorized to delete this review',
      );
    }

    await this.reviewService.delete(req.user.userId, reviewId, isAdmin);
  }

  @Get('buyer/:buyerId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Buyer)
  async getReviewByBuyerId(@Param('buyerId') buyerId: string) {
    const result = await this.reviewService.getReviewByBuyerId(buyerId);
    return result;
  }
}
