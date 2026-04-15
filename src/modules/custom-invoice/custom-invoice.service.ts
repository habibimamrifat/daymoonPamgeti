import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuthUser } from '../auth/jwt.strategy';
import { CustomInvoiceDto } from './dto/customInvoice.dto';
import { Order, OrderDocument } from '../order/schema/order.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from '../user/schemas/user.schema';
import { CustomInvoice, CustomInvoiceDocument } from './schema/invoice.schema';

@Injectable()
export class CustomInvoiceService {
  constructor(
    @InjectModel(CustomInvoice.name)
    private CustomInvoiceModel: Model<CustomInvoiceDocument>,
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  /** Create new invoice */
  async createInvoice(dto: CustomInvoiceDto, user: AuthUser) {
    try {
      const order = await this.orderModel
        .findOne({
          _id: new Types.ObjectId(dto.orderId),
        })
        .exec();
      if (!order) {
        throw new NotFoundException('Order not found');
      }

      const remainingAmount = order.totalAmount - (order.paidAmount || 0);
      order.remainingAmount = remainingAmount;

      if (order.remainingAmount < dto.amount) {
        throw new NotFoundException(
          'Invoice amount exceeds remaining amount of order ',
        );
      }

      const customInvoice = {
        orderId: order._id,
        buyerId: order.buyerId,
        shopOwnerId: user.userId,
        amount: dto.amount,
        totalAmount: dto.shippingFee
          ? order.totalAmount + dto.shippingFee
          : order.totalAmount,
        remainingAmount: order.remainingAmount - dto.amount,
        status: 'pending',
      };
      // console.log(customInvoice)
      const newInvoice = new this.CustomInvoiceModel(customInvoice);
      const invoice = await newInvoice.save();

      const updateOrder = await this.orderModel.findByIdAndUpdate(
        order._id,
        {
          $push: { customInvoiceIds: invoice._id },
          totalAmount: order.subTotal! + (dto.shippingFee ?? 0),
          shippingDetails: {
            ...order.shippingDetails,
            shippingCost: dto.shippingFee,
          },
          // paidAmount: order.paidAmount + dto.amount,
        },
        { new: true },
      );

      return {
        invoice,
        updateOrder,
      };
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  /** Find all invoices based on order */
  async orderSpecificAllInvoice(user: AuthUser, orderId: string) {
    const isOrderBelongToUser = await this.orderModel
      .findOne({
        _id: new Types.ObjectId(orderId),
        $or: [
          { shopId: new Types.ObjectId(user.userId) }, // for seller
          { buyerId: user.userId }, // for buyer
        ],
      })
      .exec();

    if (!isOrderBelongToUser) {
      throw new NotFoundException('Order not found or access denied');
    }

    const invoices = await this.CustomInvoiceModel.find({
      orderId: new Types.ObjectId(orderId),
    })
      .populate('buyerId', 'email fullName') // populate buyer details
      .populate('shopOwnerId', 'email fullName') // populate shop owner details
      .exec();

    return invoices;
  }

  /** Find single invoice by ID */
  async findSingleInvoice(invoiceId: string, user: AuthUser) {
    console.log('find spacific invoice service', invoiceId, user);

    const invoice = await this.CustomInvoiceModel.findOne({
      _id: new Types.ObjectId(invoiceId),
    })
      .populate('buyerId', 'email fullName') // populate buyer details
      .populate('shopOwnerId', 'email fullName') // populate shop owner details
      .exec();

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    // Check if the user is either the buyer or the shop owner
    if (
      invoice.buyerId['_id'].toString() !== user.userId &&
      invoice.shopOwnerId['_id'].toString() !== user.userId
    ) {
      throw new NotFoundException('Access denied');
    }

    return invoice;
  }

  /** Update invoice status */
  async invoiceMarkedAsPayed(invoiceId: string, user: AuthUser) {
    // 1. Find the invoice for this buyer
    const invoice = await this.CustomInvoiceModel.findOne({
      _id: new Types.ObjectId(invoiceId),
      buyerId: new Types.ObjectId(user.userId),
    }).exec();

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    // 2. Prevent double payment
    if (invoice.status === 'paid') {
      throw new BadRequestException('Invoice already paid');
    }

    // 3. Mark invoice as paid
    invoice.status = 'paid';
    await invoice.save();

    // 4. Find the order first
    const order = await this.orderModel.findById(invoice.orderId).exec();
    if (!order) {
      throw new NotFoundException('Associated order not found');
    }

    // 5. Update paid & remaining amounts
    const newPaidAmount = (order.paidAmount ?? 0) + invoice.amount;
    const newRemainingAmount = order.totalAmount - newPaidAmount;

    order.paidAmount = newPaidAmount;
    order.remainingAmount = newRemainingAmount;

    // 6. If fully paid, mark as completed
    if (newRemainingAmount <= 0) {
      order.status = 'completed';
    }

    await order.save();

    return { invoice, updatedOrder: order };
  }
}
