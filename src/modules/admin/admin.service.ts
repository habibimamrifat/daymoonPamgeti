import { BadRequestException, Injectable } from '@nestjs/common';
import { DeleteUserDto } from './dto/delete-admin';
import { InjectModel } from '@nestjs/mongoose/dist/common/mongoose.decorators';
import { Role, User } from '../user/schemas/user.schema';
import { Model, Types } from 'mongoose';
import { Dispute } from '../dispute/schema/dispute.schema';
import { SuspendDto } from './dto/suspend.dto';

export interface PopulatedPolicy {
  _id: Types.ObjectId;
  title: string;
}

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Dispute.name) private disputeModel: Model<Dispute>,
  ) {}

  // get unique reasons with details
  // private async getUniqueReasonsWithDetails(
  //   userId: string,
  // ): Promise<PopulatedPolicy[]> {
  //   const disputes = await this.disputeModel
  //     .find({ complainedAgainst: userId })
  //     .populate('reason', 'title');
  //   console.log("🚀 ~ AdminService ~ getUniqueReasonsWithDetails ~ disputes:", disputes)

  //   const reasonMap = new Map<string, PopulatedPolicy>();

  //   for (const dispute of disputes) {
  //     // explicitly assert dispute.reason as PopulatedPolicy[]
  //     for (const policy of dispute.reason as unknown as PopulatedPolicy[]) {
  //       if (!reasonMap.has(policy._id.toString())) {
  //         reasonMap.set(policy._id.toString(), {
  //           _id: policy._id,
  //           title: policy.title,
  //         });
  //       }
  //     }
  //   }

  //   return Array.from(reasonMap.values());
  // }

  // delete user by admin
  async delete(adminId: string, deleteDto: DeleteUserDto) {
    try {
      const admin = await this.userModel.findById(adminId);
      if (!admin || admin.role !== Role.Admin) {
        throw new BadRequestException('Only admin can delete a user');
      }

      const user = await this.userModel.findById(deleteDto.id);
      if (!user) throw new BadRequestException('Provide a correct user id');

      if (user.isDeleted)
        return { message: 'User is already deleted. No action needed.' };

      const disputes = await this.disputeModel.find({
        complainedAgainst: deleteDto.id,
      });
      const selectedReasons: Types.ObjectId[] = [];
      disputes.forEach((d) => d.reason.forEach((r) => selectedReasons.push(r)));

      await this.disputeModel.findByIdAndUpdate(deleteDto.disputeId, {
        status: 'Closed',
      });

      const updatedUser = await this.userModel.findByIdAndUpdate(
        deleteDto.id,
        {
          isDeleted: true,
          isBlocked: false,
          isSuspended: false,
          reasons: selectedReasons,
          deactivatedBy: admin.role,
        },
        { new: true },
      );

      return {
        message: 'User has been deleted successfully',
        user: updatedUser,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      throw new BadRequestException('Failed to delete user', errorMessage);
    }
  }

  // block user by admin
  async block(adminId: string, blockDto: DeleteUserDto) {
    try {
      const admin = await this.userModel.findById(adminId);
      if (!admin || admin.role !== Role.Admin) {
        throw new BadRequestException('Only admin can block a user');
      }

      const user = await this.userModel.findById(blockDto.id);
      if (!user) throw new BadRequestException('Provide a correct user id');
      if (user.isDeleted)
        throw new BadRequestException('User is already deleted');
      if (user.isSuspended)
        throw new BadRequestException('User is already suspended');
      if (user.isBlocked)
        return { message: 'User is already blocked. No action needed.' };

      const disputes = await this.disputeModel.find({
        complainedAgainst: blockDto.id,
      });
      const selectedReasons: Types.ObjectId[] = [];
      disputes.forEach((d) => d.reason.forEach((r) => selectedReasons.push(r)));

      await this.disputeModel.findByIdAndUpdate(blockDto.disputeId, {
        status: 'Closed',
      });

      const updatedUser = await this.userModel.findByIdAndUpdate(
        blockDto.id,
        {
          isBlocked: true,
          isDeleted: false,
          isSuspended: false,
          reasons: selectedReasons,
          deactivatedBy: admin.role,
        },
        { new: true },
      );

      return {
        message: 'User has been blocked successfully',
        user: updatedUser,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      throw new BadRequestException('Failed to block user', errorMessage);
    }
  }

  // suspend user by admin
  async suspend(adminId: string, suspendDto: SuspendDto) {
    try {
      const admin = await this.userModel.findById(adminId);
      if (!admin || admin.role !== Role.Admin) {
        throw new BadRequestException('Only admin can suspend a user');
      }

      const user = await this.userModel.findById(suspendDto.id);
      if (!user) throw new BadRequestException('Provide a correct user id');

      if (user.isDeleted)
        throw new BadRequestException('User is already deleted');
      if (user.isBlocked)
        throw new BadRequestException('User is already blocked');
      if (user.isSuspended)
        return { message: 'User is already suspended. No action needed.' };

      const disputes = await this.disputeModel.find({
        complainedAgainst: suspendDto.id,
      });
      const selectedReasons: Types.ObjectId[] = [];
      disputes.forEach((d) => d.reason.forEach((r) => selectedReasons.push(r)));

      await this.disputeModel.findByIdAndUpdate(suspendDto.disputeId, {
        status: 'Closed',
      });

      const updatedUser = await this.userModel.findByIdAndUpdate(
        suspendDto.id,
        {
          isSuspended: true,
          isBlocked: false,
          isDeleted: false,
          reasons: selectedReasons,
          deactivatedBy: admin.role,
          suspensionExpiresAt: suspendDto.durationInDays,
        },
        { new: true },
      );

      return {
        message: 'User has been suspended successfully',
        user: updatedUser,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      throw new BadRequestException('Failed to suspend user', errorMessage);
    }
  }

  async unblock(adminId: string, userId: string) {
    try {
      const admin = await this.userModel.findById(adminId);
      if (!admin || admin.role !== Role.Admin) {
        throw new BadRequestException('Only admin can unblock a user');
      }

      const user = await this.userModel.findById(userId);
      if (!user) {
        throw new BadRequestException('Provide a correct user id');
      }

      if (!user.isBlocked) {
        return { message: 'User is not blocked. No action needed.' };
      }

      const updatedUser = await this.userModel.findByIdAndUpdate(
        userId,
        {
          isBlocked: false,
          deactivatedBy: null,
          reasons: [],
        },
        { new: true },
      );

      return {
        message: 'User has been unblocked successfully',
        user: updatedUser,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      throw new BadRequestException('Failed to unblock user', errorMessage);
    }
  }

  // UNSUSPEND user by admin
  async unsuspend(adminId: string, userId: string) {
    try {
      const admin = await this.userModel.findById(adminId);
      if (!admin || admin.role !== Role.Admin) {
        throw new BadRequestException('Only admin can unsuspend a user');
      }

      const user = await this.userModel.findById(userId);
      if (!user) {
        throw new BadRequestException('Provide a correct user id');
      }

      if (!user.isSuspended) {
        return { message: 'User is not suspended. No action needed.' };
      }

      const updatedUser = await this.userModel.findByIdAndUpdate(
        userId,
        {
          isSuspended: false,
          suspensionExpiresAt: null,
          deactivatedBy: null,
          reasons: [],
        },
        { new: true },
      );

      return {
        message: 'User has been un-suspended successfully',
        user: updatedUser,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      throw new BadRequestException('Failed to unsuspend user', errorMessage);
    }
  }

  async restore(adminId: string, userId: string) {
    try {
      const admin = await this.userModel.findById(adminId);
      if (!admin || admin.role !== Role.Admin) {
        throw new BadRequestException('Only admin can restore a deleted user');
      }

      const user = await this.userModel.findById(userId);
      console.log('🚀 ~ AdminService ~ restore ~ user:', user);
      if (!user) {
        throw new BadRequestException('Provide a correct user id');
      }

      if (!user.isDeleted) {
        return { message: 'User is not deleted. No action needed.' };
      }

      const updatedUser = await this.userModel.findByIdAndUpdate(
        userId,
        {
          isDeleted: false,
          deactivatedBy: null,
          reasons: [],
        },
        { new: true },
      );

      return {
        message: 'User has been restored successfully',
        user: updatedUser,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      throw new BadRequestException('Failed to restore user', errorMessage);
    }
  }
}
