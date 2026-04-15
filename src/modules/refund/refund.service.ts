import { Injectable } from '@nestjs/common';
import { RequestRefundDto } from './dto/request-refund.dto';
import { CloudinaryService } from 'src/utils/cloudinary/cloudinary.service';
import { InjectModel } from '@nestjs/mongoose';
import { RefundRequest } from './schema/refund-request.schema';
import { Model } from 'mongoose';
import { AuthUser } from '../auth/jwt.strategy';
import { CustomInvoice } from '../custom-invoice/schema/invoice.schema';
import { Role } from '../user/schemas/user.schema';

@Injectable()
export class RefundService {
  constructor(
    private readonly cloudinaryService: CloudinaryService,
    @InjectModel(RefundRequest.name)
    private refundRequestModel: Model<RefundRequest>,
    @InjectModel(CustomInvoice.name)
    private customInvoiceModel: Model<CustomInvoice>,
  ) {}

  async requestRefund(
    createRefundDto: RequestRefundDto,
    userId: string,
    images: Express.Multer.File[],
  ) {
    try {
      const uploadedImages: string[] = [];
      for (const file of images) {
        const result = await this.cloudinaryService.uploadImage(file);
        uploadedImages.push(result.secure_url);
      }

      const customInvoice = await this.customInvoiceModel.findById(
        createRefundDto.invoiceId,
      );

      const refundRequest = {
        ...createRefundDto,
        shopId: customInvoice?.shopOwnerId,
        requesterId: userId,
        images: uploadedImages,
      };

      const result = await this.refundRequestModel.create(refundRequest);
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async findMyRequests(user: AuthUser) {
    const userRole = user.role;

    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
      if (userRole === Role.Buyer) {
        return await this.refundRequestModel
          .find({ requesterId: user.userId })
          .populate('shopId requesterId invoiceId');
      }

      return await this.refundRequestModel
        .find({ shopId: user.userId })
        .populate('shopId requesterId invoiceId');
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async findOne(id: string) {
    return await this.refundRequestModel
      .findById(id)
      .populate('shopId requesterId invoiceId');
  }

  async remove(id: string) {
    return await this.refundRequestModel.findByIdAndDelete(id);
  }
}
