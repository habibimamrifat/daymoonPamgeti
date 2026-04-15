import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { Model, Types } from 'mongoose';
import { Role, User, UserStatus } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcryptjs';
import { Profile, ProfileDocument } from './schemas/profile.schema';
import { Shop } from './schemas/shop.schema';
import { UpdateShopDto } from './dto/update-shop.dto';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Profile.name) private profileModel: Model<ProfileDocument>,
    @InjectModel(Shop.name) private shopModel: Model<Shop>,
    private jwtService: JwtService,
  ) {}

  async create(dto: CreateUserDto, imageUrl?: string) {
    // Hash password
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    // 1️⃣ Create user
    const newUser = new this.userModel({
      ...dto,
      password: hashedPassword,
      role: dto.role || Role.Buyer,
      phone: dto.phone || '',
      companyName: dto.companyName || '',
      isShopCreated: false,
    });

    const savedUser = await newUser.save();
    const user = savedUser.toObject();

    // 2️⃣ Auto-create profile
    await this.profileModel.create({
      userId: savedUser._id,
      fullName: savedUser.fullName,
      email: savedUser.email,
      imageUrl: imageUrl || process.env.DEFAULT_PROFILE_IMAGE,
      bio: '',
      socialLinks: [],
      phone: savedUser.phone,
      companyName: savedUser.companyName,
    });

    // 3️⃣ Auto-create shop if user is Seller
    if (savedUser.role === Role.Seller) {
      await this.shopModel.create({
        userId: savedUser._id,
        businessName: savedUser.fullName + "'s Shop",
        phoneNumber: savedUser.phone || '',
        businessType: '',
        businessDesc: '',
        businessAddress: '',
        country: '',
        storeLogo: '',
        storeBanner: '',
        storeDesc: '',
        socialMediaLinks: [],
        productCategory: [],
        productShipping: '',
        refundPolicy: [],
        paymentMethod: '',
        accountHolderName: '',
        accountNumber: '',
        acceptPrivacyPolicy: false,
      });
    }

    const payload = {
      sub: savedUser._id,
      email: savedUser.email,
      role: savedUser.role,
      userId: savedUser._id,
    };
    const token = this.jwtService.sign(payload);
    // console.log(token);

    console.log(token, 'token');
    return { ...user, access_token: token };
  }

  async updateProfileWithImage(
    userId: string,
    // updateData: Partial<User>,
    updateData: Partial<User & { bio?: string; socialLinks?: string[] }>,
    imageUrl?: string,
  ) {
    const user = await this.userModel.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true },
    );
    if (!user) throw new NotFoundException('User not found');

    // build profile update
    const profileUpdate: Partial<Profile> = {};
    if (updateData.fullName) profileUpdate.fullName = updateData.fullName;
    if (updateData.email) profileUpdate.email = updateData.email;
    if (updateData.phone) profileUpdate.phone = updateData.phone;
    if (updateData.companyName)
      profileUpdate.companyName = updateData.companyName;
    if (updateData.bio) profileUpdate.bio = updateData.bio;
    if (updateData.socialLinks)
      profileUpdate.socialLinks = updateData.socialLinks;
    if (imageUrl) profileUpdate.imageUrl = imageUrl;

    const profile = await this.profileModel.findOneAndUpdate(
      { userId: new mongoose.Types.ObjectId(userId) },
      { $set: profileUpdate },
      { new: true, upsert: true },
    );

    return { user, profile };
  }

  async findByEmail(
    email: string,
    includePassword = false,
  ): Promise<User | null> {
    if (includePassword) {
      return this.userModel.findOne({ email }).exec();
    }
    return this.userModel.findOne({ email }).select('-password').exec();
  }

  async findById(id: string, includePassword = false): Promise<User | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const objectId = new Types.ObjectId(id);

    if (includePassword) {
      return this.userModel.findById(objectId).exec();
    }
    return this.userModel.findById(objectId).select('-password').exec();
  }

  async findByIdWithRelations(
    userId: string,
    includePassword = false,
  ): Promise<User | null> {
    if (!Types.ObjectId.isValid(userId)) return null;
    const objectId = new Types.ObjectId(userId);
    const query = this.userModel
      .findById(objectId)
      .populate('profile')
      .populate('shop');

    if (!includePassword) {
      query.select('-password');
    }

    return query.exec();
  }

  async findByResetToken(token: string) {
    return this.userModel.findOne({
      resetPasswordOtp: token,
      resetPasswordOtpExpires: { $gt: new Date() },
    });
  }

  // Get all users (admin)
  // async getAllUsers(limit?: number, page?: number) {
  //   page = Math.max(1, Number(page) || 1);
  //   limit = Math.max(1, Number(limit) || 10);
  //   const skip = (page - 1) * limit;
  //   const [result, total] = await Promise.all([
  //     this.profileModel
  //       .find({})
  //       .populate({
  //         path: 'userId',
  //         match: { role: { $ne: Role.Admin } },
  //         select: '-password',
  //       })
  //       .sort({ createdAt: -1 })
  //       .skip(skip)
  //       .limit(limit)
  //       .lean(),
  //     this.profileModel.countDocuments(),
  //   ]);
  //   const totalPages = Math.ceil(total / limit);

  //   return {
  //     data: result,
  //     meta: {
  //       total,
  //       page,
  //       limit,
  //       totalPages,
  //       hasNextPage: page < totalPages,
  //       hasPrevPage: page > 1,
  //     },
  //   };
  // }

  //   async getAllUsers(limit?: number, page?: number) {
  //   page = Math.max(1, Number(page) || 1);
  //   limit = Math.max(1, Number(limit) || 10);
  //   const skip = (page - 1) * limit;

  //   const [result, total] = await Promise.all([
  //     this.profileModel
  //       .find({})
  //       .populate({
  //         path: 'userId',
  //         match: { role: { $ne: Role.Admin } }, // ✅ only non-admin users
  //         select: '-password',
  //       })
  //       .sort({ createdAt: -1 })
  //       .skip(skip)
  //       .limit(limit)
  //       .lean(),
  //     this.profileModel.countDocuments(),
  //   ]);

  //   // ✅ Filter out profiles where populate returned null (admins)
  //   const filteredResult = result.filter((profile) => profile.userId !== null);

  //   const totalPages = Math.ceil(filteredResult.length / limit);

  //   return {
  //     data: filteredResult,
  //     meta: {
  //       total: filteredResult.length,
  //       page,
  //       limit,
  //       totalPages,
  //       hasNextPage: page < totalPages,
  //       hasPrevPage: page > 1,
  //     },
  //   };
  // }

  async getAllUsers(
    limit = 10,
    page = 1,
    search = '',
    role?: Role,
    status?: UserStatus,
  ) {
    page = Math.max(1, Number(page) || 1);
    limit = Math.max(1, Number(limit) || 10);
    const skip = (page - 1) * limit;

    // 🟩 Build dynamic user match condition
    const userMatch: Record<string, any> = {
      role: { $ne: Role.Admin }, // exclude admins by default
    };

    // 🟨 Add role filter if provided
    if (role && Object.values(Role).includes(role)) {
      userMatch.role = role;
    }

    // 🟨 Add status filter if provided
    if (status && Object.values(UserStatus).includes(status)) {
      userMatch.userStatus = status;
    }

    // 🟨 Add search (regex match on fullName or email)
    if (search?.trim()) {
      userMatch.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    // 🟩 Query user IDs that match filters
    const userIds = await this.userModel.find(userMatch).select('_id').lean();
    const userIdList = userIds.map((u) => u._id);

    // 🟩 If no matching users found, return empty result early
    if (userIdList.length === 0) {
      return {
        data: [],
        meta: {
          total: 0,
          page,
          limit,
          totalPages: 0,
          hasNextPage: false,
          hasPrevPage: false,
        },
      };
    }

    // 🟩 Count total
    const total = await this.profileModel.countDocuments({
      userId: { $in: userIdList },
    });

    // 🟩 Get paginated profiles
    const profiles = await this.profileModel
      .find({ userId: { $in: userIdList } })
      .populate({
        path: 'userId',
        select: 'email fullName role userStatus phone companyName',
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const totalPages = Math.ceil(total / limit);

    return {
      data: profiles,
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  async getAllAdmins(limit?: number, page?: number) {
    page = Math.max(1, Number(page) || 1);
    limit = Math.max(1, Number(limit) || 10);
    const skip = (page - 1) * limit;

    const [admins, total] = await Promise.all([
      this.userModel
        .find({ role: Role.Admin })
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('profile') // ✅ populate profile info if linked
        .lean(),
      this.userModel.countDocuments({ role: Role.Admin }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: admins,
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  async updateShopDetails(userId: string, update: UpdateShopDto) {
    try {
      const updatePayload: Partial<Shop> = Object.fromEntries(
        Object.entries(update).filter(
          ([, value]) => value !== undefined && value !== null,
        ),
      );

      if (Object.keys(updatePayload).length === 0) {
        throw new BadRequestException('No update found');
      }

      // Find shop by userId (since one seller = one shop)
      const shop = await this.shopModel
        .findOneAndUpdate(
          { userId: new Types.ObjectId(userId) },
          { $set: updatePayload },
          { new: true, upsert: true }, // upsert ensures shop gets created if not exists
        )
        .lean();

      if (!shop) {
        throw new NotFoundException('Shop not found for this user');
      }

      // Update user flag
      const user = await this.userModel
        .findByIdAndUpdate(
          userId,
          { $set: { isShopCreated: true, shopId: shop._id } },
          { new: true },
        )
        .lean();

      return { shop, user };
    } catch (error) {
      console.log(error);
      return { shop: null, user: null };
    }
  }

  async getDisableReasons(userId: string) {
    const user = await this.userModel
      .findById(userId)
      .select('isDeleted isSuspended isBlocked reasons suspensionExpiresAt')
      .populate('reasons') // only works if reasons are ObjectIds to Policy
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // ✅ If user is active (not deleted/suspended/blocked)
    if (!user.isDeleted && !user.isSuspended && !user.isBlocked) {
      throw new BadRequestException(
        'User is not deleted, suspended, or blocked',
      );
    }

    let status: 'Deleted' | 'Suspended' | 'Blocked' = 'Blocked';
    if (user.isDeleted) status = 'Deleted';
    else if (user.isSuspended) status = 'Suspended';
    else if (user.isBlocked) status = 'Blocked';

    return {
      success: true,
      status,
      reasons: user.reasons || [],
      suspensionExpiresAt: user.suspensionExpiresAt || null,
    };
  }
}
