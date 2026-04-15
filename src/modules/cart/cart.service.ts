import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Cart } from './schema/cart.schema';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { Variant } from '../variant/schema/variant.schema';

@Injectable()
export class CartService {
  constructor(
    @InjectModel(Cart.name) private cartModel: Model<Cart>,
    @InjectModel(Variant.name) private variantModel: Model<Variant>,
  ) {}

  async addToCart(userId: string, dto: AddToCartDto) {
    const variant = await this.variantModel.findById(dto.variantId);
    if (!variant) throw new NotFoundException('Variant not found');

    const cart = await this.cartModel.findOne({
      userId: new Types.ObjectId(userId),
    });

    if (cart) {
      // Check if product + variant already exists
      const existingItem = cart.items.find(
        (item) =>
          item.productId.toString() === dto.productId &&
          item.variantId?.toString() === dto.variantId,
      );

      if (existingItem) {
        return {
          message: 'This product with selected variant is already in your cart',
          cart,
        };
      } else {
        // Add new item
        cart.items.push({
          productId: new Types.ObjectId(dto.productId),
          variantId: new Types.ObjectId(dto.variantId),
          quantity: dto.quantity ?? 1,
          priceAtAddition: variant.pricePerUnit! || 0,
        });
        await cart.save();
        await cart.populate('items.productId items.variantId');
        return {
          message: 'Product added to cart',
          cart,
        };
      }
    } else {
      // Create new cart
      const newCart = await this.cartModel.create({
        userId: new Types.ObjectId(userId),
        items: [
          {
            productId: new Types.ObjectId(dto.productId),
            variantId: new Types.ObjectId(dto.variantId),
            quantity: dto.quantity ?? 1,
            priceAtAddition: variant.pricePerUnit,
          },
        ],
      });
      await newCart.populate('items.productId items.variantId');
      return {
        message: 'Cart created and product added',
        cart: newCart,
      };
    }
  }

  async updateCartQuantity(
    userId: string,
    variantId: string,
    quantity?: number,
  ) {
    if (!quantity || quantity < 1) {
      // Remove item if quantity is zero or invalid
      return this.removeFromCart(userId, variantId);
    }

    return this.cartModel
      .findOneAndUpdate(
        {
          userId: new Types.ObjectId(userId),
          'items.variantId': new Types.ObjectId(variantId),
        },
        { $set: { 'items.$.quantity': quantity } },
        { new: true },
      )
      .populate('items.productId items.variantId');
  }

  async removeFromCart(userId: string, variantId: string) {
    return this.cartModel.findOneAndUpdate(
      { userId: new Types.ObjectId(userId) },
      { $pull: { items: { variantId: new Types.ObjectId(variantId) } } },
      { new: true },
    );
  }

  async getCart(userId: string) {
    return this.cartModel
      .findOne({ userId: new Types.ObjectId(userId) })
      .populate([
        {
          path: 'items.productId',
          populate: {
            path: 'sellerId', // populate seller inside product
          },
        },
        {
          path: 'items.variantId', // still populate variant
        },
      ]);
  }

  async clearCart(userId: string) {
    return this.cartModel.findOneAndUpdate(
      { userId: new Types.ObjectId(userId) },
      { $set: { items: [] } },
      { new: true },
    );
  }
}
