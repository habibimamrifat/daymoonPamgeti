/* eslint-disable @typescript-eslint/no-unsafe-return */
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateRfqDto } from './dto/create-rfq.dto';
import { Category, CategoryDocument } from '../category/schema/category.schema';
import { Rfq, RfqDocument } from './schema/create-rfq.schema';
import { EachCoatRfq, EachCoatRfqDocument } from './schema/each-coat.schema';
import {
  SubCategory,
  SubCategoryDocument,
} from '../sub-category/schema/sub-category.schema';
import { Product, ProductDocument } from '../product/schema/product.schema';
import { AuthUser } from '../auth/jwt.strategy';
import { User } from '../user/schemas/user.schema';
import { Shop } from '../user/schemas/shop.schema';
import { EachCoatRfqDto } from './dto/eachCoat-rfq.dto';
import { Order, ShippingDetails } from '../order/schema/order.schema';
import { UpdateQuoteDto } from './dto/update-quote.dto';

@Injectable()
export class RfqService {
  constructor(
    @InjectModel(Rfq.name) private readonly rfqModel: Model<RfqDocument>,
    @InjectModel(EachCoatRfq.name)
    private readonly eachCoatRfqModel: Model<EachCoatRfqDocument>,
    @InjectModel(Category.name)
    private readonly categoryModel: Model<CategoryDocument>,
    @InjectModel(SubCategory.name)
    private readonly subCategoryModel: Model<SubCategoryDocument>,
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
    @InjectModel(User.name)
    private readonly UserModel: Model<User & Document>,
    @InjectModel(Shop.name)
    private readonly ShopModel: Model<Shop & Document>,
    @InjectModel(Order.name)
    private readonly OrderModel: Model<Order & Document>,
  ) {}

  /**Create new RFQ*/
  async createRFQ(rfqData: CreateRfqDto & { buyerId: string }) {
    // console.log(rfqData);
    try {
      const isCatExist = await this.categoryModel
        .findById(rfqData.categoryId)
        .select('name');
      // if (!isCatExist) {
      //   throw new NotFoundException(
      //     'category is not found please provide valid category',
      //   );
      // }

      // const isSubCatExist = await this.subCategoryModel.findOne({
      //   _id: rfqData.subCategoryId,
      //   categoryId: rfqData.categoryId,
      // });
      // if (!isSubCatExist) {
      //   throw new NotFoundException(
      //     'Subcategory is not found, or subcategory is not subcategory of provided category id please provide valid category',
      //   );
      // }

      // Build dynamic filter
      // const productAndVariantFilter = rfqData.variantId
      //   ? {
      //       _id: rfqData.productId,
      //       categoryId: new Types.ObjectId(rfqData.categoryId),
      //       variantIds: { $in: [new Types.ObjectId(rfqData.variantId)] },
      //     }
      //   : {
      //       _id: rfqData.productId,
      //       categoryId: new Types.ObjectId(rfqData.categoryId),
      //     };

      // // Check if product exists with (optional) variant
      // const isProductExist = await this.productModel.findOne(
      //   productAndVariantFilter,
      // );

      // if (!isProductExist) {
      //   throw new NotFoundException(
      //     'Product is not found or product is not product of provided category id please provide valid product, or the variant is not variant of that product',
      //   );
      // }

      const newRfq = new this.rfqModel({
        ...rfqData,
        categoryName: isCatExist ? isCatExist.name : '',
      });
      const result = await newRfq.save();
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async findAll() {
    const populateFields = [
      'categoryId',
      'subCategoryId',
      'productId',
      'variantId',
      'buyerId',
      'assignedShopId',
    ];

    // if (user.role === 'Seller') {
    //   // Get the shop for this seller
    //   const shop = await this.ShopModel.findOne({
    //     userId: new Types.ObjectId(user.userId),
    //   });
    //   if (!shop?._id) {
    //     throw new NotFoundException('Seller has no shop assigned');
    //   }

    //   if (!shop.productCategory || shop.productCategory.length === 0) {
    //     throw new NotFoundException(
    //       'Seller has no product categories assigned',
    //     );
    //   }

    // Find RFQs assigned to this shop and matching the categoryName in seller's productCategory
    return await this.rfqModel.find().populate(populateFields).exec();

    // Buyer/Admin: return all RFQs
    // return await this.rfqModel.find().populate(populateFields).exec();
  }

  /** Get all personal RFQs*/
  async findAllPersonal(user: AuthUser) {
    let allRfq: RfqDocument[];

    if (user.role === 'Buyer') {
      return (allRfq = await this.rfqModel
        .find({ buyerId: user.userId })
        .populate('productId buyerId')
        .exec());
    } else if (user.role === 'Seller') {
      const seller = await this.UserModel.findById(user.userId).select(
        'shopId',
      );
      if (!seller?.shopId) {
        throw new NotFoundException(
          'Seller does not have a shopId assigned yet. Please create Shop.',
        );
      }

      allRfq = await this.rfqModel
        .find({ assignedShopId: new Types.ObjectId(seller.shopId) })
        .populate('productId buyerId')
        .exec();
    } else if (user.role === 'Admin') {
      allRfq = await this.rfqModel
        .find()
        .populate('productId buyerId,')
        .populate('buyerId')
        .populate('EachCoatRfq')
        .exec();
    } else {
      throw new NotFoundException('Role not found');
    }

    return allRfq;
  }

  /**Seller creates a quote (EachCoatRfq)*/
  async createQuote(quoteData: EachCoatRfqDto, user: AuthUser) {
    try {
      console.log('user', user);
      const seller = await this.UserModel.findById(user.userId).select(
        'shopId',
      );

      console.log('shopId', seller);

      if (!seller?.shopId) {
        throw new NotFoundException(
          'Seller does not have a shopId assigned yet. Please create Shop.',
        );
      }
      const isRfqExist = await this.eachCoatRfqModel.findOne({
        _id: quoteData.rfqId,
        shopId: seller.shopId,
      });

      if (isRfqExist) {
        throw new NotFoundException(
          'You have already quoted on this . please check myRFQ',
        );
      }

      const newQuote = new this.eachCoatRfqModel({
        ...quoteData,
        totalPrice: quoteData.maxPrice,
        shopId: new Types.ObjectId(seller.shopId), //leteral shopId
      });
      const newQuoteMade = newQuote.save();

      const updatedRfq = await this.rfqModel.findByIdAndUpdate(
        quoteData.rfqId,
        { $push: { allCoatIds: (await newQuoteMade)._id } },
        { new: true },
      );

      if (!updatedRfq) {
        throw new NotFoundException('RFQ not found to add the quote');
      }

      return newQuoteMade;
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  // accept a quote by buyer
  async acceptQuote(quoteId: string, user: AuthUser) {
    const isQuoteExist = await this.eachCoatRfqModel.findById(quoteId);
    if (!isQuoteExist) {
      throw new NotFoundException('Quote not found with the provided ID');
    }

    const rfq = await this.rfqModel.findById(isQuoteExist.rfqId);
    if (!rfq) {
      throw new NotFoundException(
        'RFQ associated with this quote not found. Data integrity issue.',
      );
    }

    if (rfq.buyerId.toString() !== user.userId) {
      throw new NotFoundException(
        'You are not authorized to accept this quote.for this RFQ',
      );
    }
    if (rfq.status === 'closed') {
      throw new NotFoundException('This RFQ is already closed.');
    }

    rfq.status = 'closed';
    rfq.assignedShopId = new Types.ObjectId(isQuoteExist.shopId);
    rfq.acceptedQuoteId = new Types.ObjectId(quoteId);

    await rfq.save();

    await this.eachCoatRfqModel.findOneAndUpdate(
      { _id: isQuoteExist._id },
      {
        isAccepted: true,
      },
    );

    isQuoteExist.isAccepted = true;
    await isQuoteExist.save();

    return { message: 'Quote accepted and RFQ closed successfully', rfq };
  }

  /**Get RFQ by ID*/
  async findSingleRFQ(id: string) {
    // 1️⃣ Find the RFQ itself
    const RFQ = await this.rfqModel
      .findOne({ _id: new Types.ObjectId(id) })
      .populate(
        'categoryId subCategoryId productId variantId buyerId assignedShopId allCoatIds',
      )
      .exec();
    if (!RFQ) return null;

    // 2️⃣ Fetch related quotes from EachCoatRfq collection
    const quotes = await this.eachCoatRfqModel
      .find({ rfqId: id })
      .lean()
      .exec();

    // 3️⃣ Sort quotes based on RFQ status
    if (quotes.length > 0) {
      if (RFQ.status !== 'closed') {
        // RFQ is still open → sort by lowest maxPrice
        quotes.sort((a, b) => a.maxPrice - b.maxPrice);
      } else {
        // RFQ is closed → put accepted quote(s) first
        quotes.sort((a, b) => {
          if (a.isAccepted === b.isAccepted) return 0;
          return a.isAccepted ? -1 : 1; // accepted one goes on top
        });
      }
    }
    // 4️⃣ Merge back into RFQ response
    let result: any;

    console.log(RFQ.allCoatIds, 'all');

    if (RFQ.acceptedQuoteId) {
      const acceptedOnlyArray = RFQ.allCoatIds.filter(
        (id) => id._id.toString() === RFQ.acceptedQuoteId?._id.toString(),
      );
      result = {
        ...RFQ.toObject(),
        allCoatIds: acceptedOnlyArray,
      };
    } else {
      // console.log('no accepted');
      result = {
        ...RFQ.toObject(),
        allCoatIds: quotes, // replace ObjectId[] with actual sorted quotes
      };
    }

    return result;
  }

  async createOrderFromRfq(
    rfqId: string,
    user: AuthUser,
    shippingDetails: ShippingDetails,
    customized?: { quantity: number; totalAmount: number },
  ) {
    // 1️⃣ Find RFQ
    try {
      const targetRfq = await this.rfqModel.findById(rfqId).lean();
      console.log(targetRfq);
      if (!targetRfq) {
        throw new NotFoundException(`No RFQ found with ID: ${rfqId}`);
      }

      if (!targetRfq.assignedShopId) {
        throw new NotFoundException(
          'This rfq has not accept any Quote, cant make order',
        );
      }

      const isAssignedShop = await this.UserModel.findById(
        new Types.ObjectId(user.userId),
      );

      if (!isAssignedShop?.shopId) {
        throw new NotFoundException('user data to find shop is not found');
      }

      // 2️⃣ Ensure only buyer who owns the RFQ can create an order
      if (
        targetRfq.assignedShopId.toString() !== isAssignedShop.shopId.toString()
      ) {
        throw new BadRequestException(
          'You are not authorized to create an order for this RFQ.',
        );
      }

      // 3️⃣ Ensure RFQ is closed (quote accepted)
      if (targetRfq.status !== 'closed') {
        throw new BadRequestException(
          'This RFQ is still open. No quote has been accepted yet — cannot create an order.',
        );
      }

      const quotData = await this.eachCoatRfqModel.findOne(
        new Types.ObjectId(targetRfq.acceptedQuoteId),
      );

      // 4️⃣ Prepare order payload
      const orderPayload = {
        buyerId: new Types.ObjectId(targetRfq.buyerId),
        shopId: new Types.ObjectId(user.userId),
        products: [
          {
            productId: targetRfq.productId
              ? new Types.ObjectId(targetRfq.productId)
              : null,
            variantId: targetRfq.variantId
              ? new Types.ObjectId(targetRfq.variantId)
              : null,
            quantity: customized?.quantity || quotData?.quantity, //make it customizable
            totalPrice: customized?.totalAmount || quotData?.totalPrice, // take it from Quotes
            images: targetRfq.images,
          },
        ],
        shippingDetails: shippingDetails,
        totalAmount: customized?.totalAmount || quotData?.totalPrice,
        platformFee:
          ((customized?.totalAmount || quotData?.totalPrice) ?? 0) * 0.03,
        status: 'pending',
        isRFQ: true,
        customInvoiceIds: [],
      };

      // 5️⃣ Create the order
      const newOrder = await this.OrderModel.create(orderPayload);

      // 6️⃣ Return result
      return {
        success: true,
        message: 'Order successfully created from RFQ.',
        data: newOrder,
      };
    } catch (error) {
      console.log(error);
    }
  }

  /**Get all quotes for a specific RFQ*/
  async findSingleQuotesByCoatId(quoteId: string) {
    return this.eachCoatRfqModel
      .findOne({ _id: quoteId })
      .populate('shopId')
      .exec();
  }

  async findMyQuotes(userId: string) {
    try {
      const shop = await this.ShopModel.findOne({
        userId: new Types.ObjectId(userId),
      });

      const quotes = await this.eachCoatRfqModel
        .find({
          shopId: shop?._id,
        })
        .populate('rfqId shopId');

      return quotes;
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async updateQuote(sellerId: string, quoteId: string, dto: UpdateQuoteDto) {
    try {
      const shop = await this.ShopModel.findOne({
        userId: new Types.ObjectId(sellerId),
      });

      const isQuoteExist = await this.eachCoatRfqModel.findOne({
        _id: new Types.ObjectId(quoteId),
        shopId: shop?._id,
      });

      if (!isQuoteExist)
        throw new NotFoundException('Quote not found for this user');

      // Update fields dynamically
      const updatedQuote = await this.eachCoatRfqModel.findByIdAndUpdate(
        quoteId,
        {
          ...dto,
          totalPrice: dto.maxPrice || isQuoteExist.totalPrice,
          updatedAt: new Date(),
        },
        { new: true },
      );

      return updatedQuote;
    } catch (error) {
      console.log(error);
      throw error;
    }
  }
}
