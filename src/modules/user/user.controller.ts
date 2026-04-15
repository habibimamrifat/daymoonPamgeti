/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Put,
  Query,
  Request,
  UnauthorizedException,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UserService } from './user.service';
import { AuthUser } from '../auth/jwt.strategy';
import { RolesGuard } from 'src/common/guard/roles.guard';
import { Roles } from 'src/common/decorator/roles.decorator';
import { Role, UserStatus } from './schemas/user.schema';
import { UpdateShopDto } from './dto/update-shop.dto';
import { CloudinaryService } from 'src/utils/cloudinary/cloudinary.service';
import { AnyFilesInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { imageFileFilter } from '../../utils/multer';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { memoryStorage } from 'multer';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { ApiBody } from '@nestjs/swagger';

@Controller('user')
export class UserController {
  constructor(
    private userService: UserService,
    private cloudinaryService: CloudinaryService,
  ) {}

  @ApiBody({ type: CreateUserDto })
  @UseInterceptors(
    FileInterceptor('image', {
      storage: memoryStorage,
      fileFilter: imageFileFilter,
    }),
  )
  async createUser(
    @Body() body: CreateUserDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const userExists = await this.userService.findByEmail(body.email);

    if (userExists) {
      throw new BadRequestException('Email already in use');
    }

    let imageUrl = process.env.DEFAULT_PROFILE_IMAGE || '';
    if (file) {
      const uploadResult = await this.cloudinaryService.uploadImage(file);
      imageUrl = uploadResult.secure_url;
    }
    const res = await this.userService.create(body, imageUrl);

    // ✅ Remove sensitive fields before returning
    const { password, ...safeUser } = res;

    return safeUser;
  }

  @Patch('update-profile')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('image', {
      storage: memoryStorage(),
      fileFilter: imageFileFilter,
    }),
  )
  async updateProfile(
    @Request() req,
    @UploadedFile() file?: Express.Multer.File,
    @Body('data') data?: string, // JSON string from form-data
  ) {
    // Parse JSON safely with type
    let body: UpdateUserDto = {};
    if (data) {
      try {
        body = JSON.parse(data) as UpdateUserDto;
      } catch (err) {
        throw new BadRequestException('Invalid JSON in data field', err);
      }
    }

    // Upload image if present
    let imageUrl: string | undefined;
    if (file) {
      const uploadResult = await this.cloudinaryService.uploadImage(file);
      imageUrl = uploadResult.secure_url;
    }

    // Update profile
    const updatedUser = await this.userService.updateProfileWithImage(
      req.user.userId,
      body,
      imageUrl,
    );

    return updatedUser;
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Buyer, Role.Seller)
  async getProfile(@Request() req: { user: AuthUser }) {
    try {
      const user = await this.userService.findByIdWithRelations(
        req.user.userId,
      );
      if (!user) {
        return { message: 'User not found' };
      }
      return user;
    } catch (error) {
      console.error('Error in getProfile():', error);
      throw error;
    }
  }

  @Put('shop')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin, Role.Seller)
  @UseInterceptors(AnyFilesInterceptor())
  async updateShop(
    @UploadedFiles() files: Express.Multer.File[],
    @Body('data') data: string,
    @GetUser() user: AuthUser,
  ) {
    if (!user) {
      throw new UnauthorizedException();
    }
    const userId = user.userId;
    const parsedData: UpdateShopDto = JSON.parse(data) as UpdateShopDto;

    const uploadedImages: Record<string, string> = {};
    for (const file of files) {
      const result = await this.cloudinaryService.uploadImage(file);
      if (file.fieldname === 'storeLogo')
        uploadedImages.storeLogo = result.secure_url;
      if (file.fieldname === 'storeBanner')
        uploadedImages.storeBanner = result.secure_url;
    }

    const updatedShop = await this.userService.updateShopDetails(userId, {
      ...parsedData,
      ...uploadedImages,
    });

    return updatedShop;
  }

  // For web registration flow
  @Put('shop/registration')
  @UseInterceptors(AnyFilesInterceptor())
  async updateShopAtRegistration(
    @UploadedFiles() files: Express.Multer.File[],
    @Body('data') data: string,
  ) {
    const { user } = JSON.parse(data) as { user: AuthUser } & UpdateShopDto;

    if (!user) {
      throw new UnauthorizedException();
    }
    const userId = user.userId;
    const parsedData: UpdateShopDto = JSON.parse(data) as UpdateShopDto;

    const uploadedImages: Record<string, string> = {};
    for (const file of files) {
      const result = await this.cloudinaryService.uploadImage(file);
      if (file.fieldname === 'storeLogo')
        uploadedImages.storeLogo = result.secure_url;
      if (file.fieldname === 'storeBanner')
        uploadedImages.storeBanner = result.secure_url;
    }

    const updatedShop = await this.userService.updateShopDetails(userId, {
      ...parsedData,
      ...uploadedImages,
    });

    return updatedShop;
  }

  // @Put('shop/:userId')
  // @UseGuards(JwtAuthGuard, RolesGuard)
  // @Roles(Role.Admin, Role.Seller)
  // async updateShop(
  //   @Param('userId') userId: string,
  //   @Body() updateShopDto: UpdateShopDto,
  // ) {
  //   return this.userService.updateShopDetails(userId, updateShopDto);
  // }

  // Get all users (admin only)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin)
  @Get('all-users')
  async getAllUsers(
    @Query('limit') limit: number,
    @Query('page') page: number,
    @Query('search') search: string,
    @Query('role') role?: Role,
    @Query('status') status?: UserStatus,
  ) {
    const parsedLimit = Number(limit);
    const parsedPage = Number(page);

   

    const allUsers = await this.userService.getAllUsers(
      parsedLimit,
      parsedPage,
      search,
      role,
      status,
    );

    return allUsers;
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin)
  @Get('all-admin')
  async getAllAdmins(
    @Query('limit') limit: number,
    @Query('page') page: number,
  ) {
    const parsedLimit = Number(limit);
    const parsedPage = Number(page);

    const allUsers = await this.userService.getAllAdmins(
      parsedLimit,
      parsedPage,
    );

    return allUsers;
  }

  @Get('/:userId/disable-reasons')
  async disableUser(@Param('userId') userId: string) {
    return this.userService.getDisableReasons(userId);
  }
}
