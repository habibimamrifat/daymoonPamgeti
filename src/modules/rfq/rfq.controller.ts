/* eslint-disable @typescript-eslint/no-unsafe-return */
import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
  Get,
  Param,
  Patch,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { RfqService } from './rfq.service';
import { Roles } from 'src/common/decorator/roles.decorator';
import { RolesGuard } from 'src/common/guard/roles.guard';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Role } from '../user/schemas/user.schema';
import { CreateRfqDto } from './dto/create-rfq.dto';
import { AuthUser } from '../auth/jwt.strategy';
import { EachCoatRfqDto } from './dto/eachCoat-rfq.dto';
import { ShippingDetails } from '../order/schema/order.schema';
import { UpdateQuoteDto } from './dto/update-quote.dto';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { CloudinaryService } from 'src/utils/cloudinary/cloudinary.service';

@Controller('rfq')
export class RfqController {
  constructor(
    private readonly rfqService: RfqService,
    private cloudinaryService: CloudinaryService,
  ) {}

  //create Rfq from buyer side
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Buyer)
  @Post('create-rfq')
  @UseInterceptors(AnyFilesInterceptor())
  async createRFQ(
    @Body('data') data: string,
    @Req() req: { user: AuthUser },
    @UploadedFiles() files?: Express.Multer.File[],
  ) {
    const createRfqDto = JSON.parse(data) as CreateRfqDto;
    if (files) {
      const uploadedImages: string[] = [];
      for (const file of files) {
        const result = await this.cloudinaryService.uploadImage(file);
        uploadedImages.push(result.secure_url);
      }
      createRfqDto.images = uploadedImages;
    }

    return await this.rfqService.createRFQ({
      ...createRfqDto,
      buyerId: req.user.userId,
    });
  }

  /** findAllPersonal RFQs */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Buyer, Role.Admin, Role.Seller)
  @Get('all')
  async findAll() {
    return await this.rfqService.findAll();
  }

  /** findAllPersonal RFQs */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Buyer, Role.Admin, Role.Seller)
  @Get('find-All-Personal')
  async findAllPersonal(@Req() req: { user: AuthUser }) {
    return await this.rfqService.findAllPersonal(req.user);
  }

  //coat on a rfq
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Seller)
  @Post('add-coat')
  async createQuote(
    @Body() body: EachCoatRfqDto,
    @Req() req: { user: AuthUser },
  ) {
    return await this.rfqService.createQuote(body, req.user);
  }

  // accept a quote by buyer
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Buyer)
  @Post('accept-quote/:quoteId')
  async acceptQuote(
    @Param('quoteId') quoteId: string,
    @Req() req: { user: AuthUser },
  ) {
    return await this.rfqService.acceptQuote(quoteId, req.user);
  }

  //create an order from rfq
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Seller)
  @Post('create-order-from-rfq/:rfqId')
  async createOrderFromRfq(
    @Param('rfqId') rfqId: string,
    @Req() req: { user: AuthUser },
    @Body('shippingDetails') shippingDetails: ShippingDetails,
    @Body('customized') customized: { quantity: number; totalAmount: number },
  ) {
    return this.rfqService.createOrderFromRfq(
      rfqId,
      req.user,
      shippingDetails,
      customized,
    );
  }

  /**Get RFQ by ID*/
  @Get('fiendSingleRFQ/:id')
  async findSingleRFQ(@Param('id') id: string) {
    return await this.rfqService.findSingleRFQ(id);
  }

  @Get('findSingleQuotesByCoatId/:id')
  async findSingleQuotesByCoatId(@Param('id') id: string) {
    console.log('id', id);
    return this.rfqService.findSingleQuotesByCoatId(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Seller)
  @Get('quote/my-quotes')
  async findMyQuotes(@Req() req: { user: AuthUser }) {
    return await this.rfqService.findMyQuotes(req.user.userId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Seller)
  @Patch('/quote/update/:id')
  async updateQuote(
    @Param('id') id: string,
    @Req() req: { user: AuthUser },
    @Body() dto: UpdateQuoteDto,
  ) {
    return await this.rfqService.updateQuote(req.user.userId, id, dto);
  }
}
