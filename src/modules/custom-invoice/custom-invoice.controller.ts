import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
  Get,
  Param,
  Patch,
  // Delete,
} from '@nestjs/common';
import { CustomInvoiceService } from './custom-invoice.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from 'src/common/guard/roles.guard';
import { Roles } from 'src/common/decorator/roles.decorator';
import { Role } from '../user/schemas/user.schema';
import { AuthUser } from '../auth/jwt.strategy';
import { CustomInvoiceDto } from './dto/customInvoice.dto';

@Controller('custom-invoice')
export class CustomInvoiceController {
  constructor(private readonly customInvoiceService: CustomInvoiceService) {}

  /** Create invoice (Admin & Seller) */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Seller)
  @Post('create_invoice')
  async createInvoice(
    @Body() dto: CustomInvoiceDto,
    @Req() req: { user: AuthUser },
  ) {
    // console.log(req.user);
    return await this.customInvoiceService.createInvoice(dto, req.user);
  }

  /** Get all invoices (Admin, Seller, Buyer) */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Seller, Role.Buyer)
  @Get('orderSpecific_allInvoices/:orderId')
  async orderSpecificAllInvoice(
    @Param('orderId') orderId: string,
    @Req() req: { user: AuthUser },
  ) {
    // console.log('from controller', orderId);
    return await this.customInvoiceService.orderSpecificAllInvoice(
      req.user,
      orderId,
    );
  }

  /** Get single invoice by ID */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Seller, Role.Buyer)
  @Get('findSingleInvoice/:invoiceId')
  async findSingleInvoice(
    @Param('invoiceId') invoiceId: string,
    @Req() req: { user: AuthUser },
  ) {
    console.log('find single invoice', invoiceId, req.user);
    return await this.customInvoiceService.findSingleInvoice(
      invoiceId,
      req.user,
    );
  }

  /** Update invoice status (Admin, Seller, Buyer) */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Seller, Role.Buyer)
  @Patch('invoiceMarkedAsPayed/:invoiceId')
  async invoiceMarkedAsPayed(
    @Param('invoiceId') invoiceId: string,
    @Req() req: { user: AuthUser },
  ) {
    return await this.customInvoiceService.invoiceMarkedAsPayed(
      invoiceId,
      req.user,
    );
  }
}
