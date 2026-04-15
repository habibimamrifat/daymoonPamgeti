import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateDisputeDto } from './dto/create-dispute.dto';
import mongoose, { Model } from 'mongoose';
import { Dispute } from './schema/dispute.schema';
import { InjectModel } from '@nestjs/mongoose';
import { User } from '../user/schemas/user.schema';
import { Policy } from '../policy/schema/policy.schema';

@Injectable()
export class DisputeService {
  constructor(
    @InjectModel(Dispute.name) private disputeModel: Model<Dispute>,
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Policy.name) private policyModel: Model<Policy>,
  ) {}
  // async create(
  //   userId: string,
  //   createDisputeDto: CreateDisputeDto,
  //   files: string[],
  // ) {
  //   try {
  //     const isUserExist = await this.userModel.findById(
  //       createDisputeDto.complainedAgainst,
  //     );
  //     if (!isUserExist) {
  //       throw new BadRequestException('Against user ID does not exist');
  //     }
  //     let reasonIds: string[] = [];

  //     if (Array.isArray(createDisputeDto.reason)) {
  //       reasonIds = createDisputeDto.reason.flatMap((r) => r.split(','));
  //     } else if (typeof createDisputeDto.reason === 'string') {
  //       reasonIds = (createDisputeDto.reason as string).split(',');
  //     }

  //     // Trim whitespace
  //     reasonIds = reasonIds.map((id) => id.trim());

  //     // ✅ Validate all ObjectIds
  //     const validReasonIds = reasonIds.filter((id) =>
  //       mongoose.Types.ObjectId.isValid(id),
  //     );

  //     if (!validReasonIds.length) {
  //       throw new BadRequestException('No valid reason IDs provided');
  //     }

  //     // ✅ Fetch matching policies
  //     const policies = await this.policyModel.find({
  //       _id: {
  //         $in: validReasonIds.map((id) => new mongoose.Types.ObjectId(id)),
  //       },
  //     });

  //     if (policies.length !== reasonIds.length) {
  //       throw new BadRequestException(
  //         'No matching policies found for provided IDs',
  //       );
  //     }

  //     // ✅ Check if dispute already exists between users
  //     const isDisputeExist = await this.disputeModel.findOne({
  //       complainantId: userId,
  //       complainedAgainst: createDisputeDto.complainedAgainst,
  //     });

  //     if (isDisputeExist) {
  //       throw new BadRequestException(
  //         'You already have a dispute against this user',
  //       );
  //     }

  //     // ✅ Validate target user

  //     // ✅ Create dispute
  //     const createdDispute = new this.disputeModel({
  //       complainantId: userId,
  //       complainedAgainst: createDisputeDto.complainedAgainst,
  //       reason: validReasonIds,
  //       evidence: {
  //         image: files,
  //         description: createDisputeDto.description,
  //       },
  //     });

  //     return await createdDispute.save();
  //   } catch (error) {
  //     console.log(error);
  //     throw new BadRequestException(
  //       error instanceof Error ? error.message : 'Failed to create dispute',
  //     );
  //   }
  // }

  async create(
    userId: string,
    createDisputeDto: CreateDisputeDto,
    files: string[],
  ) {
    try {
      // ✅ Check if the target user exists
      const targetUser = await this.userModel.findById(
        createDisputeDto.complainedAgainst,
      );
      if (!targetUser) {
        throw new BadRequestException(
          'The user you are complaining against does not exist',
        );
      }

      // ✅ Validate reason IDs (now always an array from DTO)
      const reasonIds = createDisputeDto.reason
        .map((id) => id.trim())
        .filter((id) => mongoose.Types.ObjectId.isValid(id));

      if (!reasonIds.length) {
        throw new BadRequestException('No valid reason IDs provided');
      }

      // ✅ Check if all reasons exist in Policy collection
      const policies = await this.policyModel.find({ _id: { $in: reasonIds } });

      if (policies.length !== reasonIds.length) {
        throw new BadRequestException('Some provided policy IDs are invalid');
      }

      // ✅ Check for duplicate disputes
      const existingDispute = await this.disputeModel.findOne({
        complainedBy: userId,
        complainedAgainst: createDisputeDto.complainedAgainst,
      });

      if (existingDispute) {
        throw new BadRequestException(
          'You already have an active dispute against this user',
        );
      }

      // ✅ Create dispute
      const dispute = await this.disputeModel.create({
        complainedBy: userId,
        complainedAgainst: createDisputeDto.complainedAgainst,
        reason: reasonIds,
        evidence: {
          image: files || [],
          description: createDisputeDto.description,
        },
      });

      // ✅ Optionally populate user info for response
      return this.disputeModel
        .findById(dispute._id)
        .populate('complainedBy', 'fullName email role')
        .populate('complainedAgainst', 'fullName email role')
        .populate('reason', 'title description');
    } catch (error: unknown) {
      console.error('❌ Error creating dispute:', error);

      if (error instanceof Error) {
        throw new BadRequestException(error.message);
      }

      throw new BadRequestException('Failed to create dispute');
    }
  }

  async getAllDisputes(limit?: number, page?: number, status?: string) {
    page = Math.max(1, Number(page) || 1);
    limit = Math.max(1, Number(limit) || 10);
    const skip = (page - 1) * limit;

    // 🟩 Build dynamic filter
    const filter: Record<string, any> = {};
    if (status) {
      filter.status = status; // e.g. "Open" or "Closed"
    }

    // 🟩 Count total filtered disputes
    const total = await this.disputeModel.countDocuments(filter);

    // 🟩 Fetch filtered + paginated disputes
    const disputes = await this.disputeModel
      .find(filter)
      .populate({
        path: 'complainedBy',
        select: 'fullName email role',
      })
      .populate({
        path: 'complainedAgainst',
        select: 'fullName email role status',
      })
      .populate({
        path: 'reason',
        select: 'title description',
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()
      .exec();

    const totalPages = Math.ceil(total / limit);

    // 🟩 Return paginated + filtered results
    return {
      data: disputes,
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

  async discardReport(id: string) {
    return this.disputeModel.findByIdAndUpdate(id, { status: 'Closed' }).exec();
  }
}
