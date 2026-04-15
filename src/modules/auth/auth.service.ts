/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import * as bcrypt from 'bcryptjs';
import { Role } from '../user/schemas/user.schema';
import { MailService } from '../mail/mail.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import jwt from 'jsonwebtoken';
import { Model, Types } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { Policy, PolicyDocument } from '../policy/schema/policy.schema';

@Injectable()
export class AuthService {
  private readonly JWT_RESET_SECRET: string;
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private mailService: MailService,
    @InjectModel(Policy.name) private policyModel: Model<PolicyDocument>,
  ) {
    this.JWT_RESET_SECRET = process.env.JWT_RESET_SECRET || 'your_reset_secret';
  }

  // Signup
  async signup(
    email: string,
    password: string,
    fullName: string,
    imageUrl: string,
    role?: Role,
    phone?: string,
    companyName?: string,
  ) {
    try {
      const userExists = await this.userService.findByEmail(email);
      if (userExists) {
        throw new BadRequestException('Email already in use');
      }

      const res = await this.userService.create(
        { email, password, fullName, role, phone, companyName },
        imageUrl,
      );

      console.log(res);

      return res;
    } catch (error: any) {
      return { message: 'Error creating user', error };
    }
  }

  // Login
  // async login(email: string, pass: string) {
  //   const user = await this.userService.findByEmail(email, true);
  //   if (user?.isDeleted) {
  //     const reasons = await this.policyModel
  //       .find({ _id: { $in: user.reasons } })
  //       .exec();

  //     const violationSummary = reasons.map((reason) => {
  //       const count = user.reasons.filter(
  //         (r) => r.toString() === (reason._id as Types.ObjectId).toString(),
  //       ).length;
  //       return {
  //         title: reason.title,
  //         timesViolated: count,
  //       };
  //     });

  //     return {
  //       message: `Your account has been deleted by ${user.deactivatedBy}. Please contact support with ${user.deactivatedBy} for more information.`,
  //       totalViolatedPolicies: user.reasons.length,
  //       violationSummary,
  //     };
  //   }
  //   if (user?.isBlocked) {
  //     const reasons = await this.policyModel
  //       .find({ _id: { $in: user.reasons } })
  //       .exec();

  //     const violationSummary = reasons.map((reason) => {
  //       const count = user.reasons.filter(
  //         (r) => r.toString() === (reason._id as Types.ObjectId).toString(),
  //       ).length;
  //       return {
  //         title: reason.title,
  //         timesViolated: count,
  //       };
  //     });

  //     return {
  //       message: `Your account has been blocked by ${user.deactivatedBy}. Please contact support with ${user.deactivatedBy} for more information.`,
  //       totalViolatedPolicies: user.reasons.length,
  //       violationSummary,
  //     };
  //   }
  //   if (user?.isSuspended) {
  //     const reasons = await this.policyModel
  //       .find({ _id: { $in: user.reasons } })
  //       .exec();

  //     const violationSummary = reasons.map((reason) => {
  //       const count = user.reasons.filter(
  //         (r) => r.toString() === (reason._id as Types.ObjectId).toString(),
  //       ).length;
  //       return {
  //         title: reason.title,
  //         timesViolated: count,
  //       };
  //     });

  //     return {
  //       message: `Your account has been Suspended by ${user.deactivatedBy}.Your Account is currently suspended expires at ${user.suspensionExpiresAt?.toISOString() ?? 'N/A'}. Please contact support with ${user.deactivatedBy} for more information.`,
  //       totalViolatedPolicies: user.reasons.length,
  //       violationSummary,
  //     };
  //   }
  //   if (!user) throw new UnauthorizedException('Invalid credentials');

  //   const isMatch = await bcrypt.compare(pass, user.password);
  //   if (!isMatch) throw new UnauthorizedException('Invalid credentials');

  //   const payload = {
  //     sub: user._id,
  //     email: user.email,
  //     role: user.role,
  //     userId: user._id,
  //   };
  //   const userObj = user.toObject() as Record<string, any>;
  //   // eslint-disable-next-line @typescript-eslint/no-unused-vars
  //   const { password, ...userWithoutPassword } = userObj;

  //   return {
  //     access_token: this.jwtService.sign(payload),
  //     user: userWithoutPassword,
  //   };
  // }

  async login(email: string, pass: string) {

    
    try {
      const user = await this.userService.findByEmail(email, true);
      if (!user) throw new UnauthorizedException('Invalid credentials');

      // Helper: violation summary builder
      const getViolationSummary = async () => {
        if (!user.reasons?.length) return [];
        const reasons = await this.policyModel
          .find({ _id: { $in: user.reasons } })
          .exec();

        return reasons.map((reason) => {
          const count = user.reasons.filter(
            (r) => r.toString() === (reason._id as Types.ObjectId).toString(),
          ).length;
          return { title: reason.title, timesViolated: count };
        });
      };

      // Handle deleted, blocked, suspended users
      // if (user.isDeleted || user.isBlocked || user.isSuspended) {
      //   await getViolationSummary();
      //   const status = user.isDeleted
      //     ? 'deleted'
      //     : user.isBlocked
      //       ? 'blocked'
      //       : 'suspended';

      //   const suspensionMsg = user.isSuspended
      //     ? ` Your account is currently suspended and will expire at ${
      //         user.suspensionExpiresAt?.toISOString() ?? 'N/A'
      //       }.`
      //     : '';

      //   throw new ForbiddenException(
      //     `Your account has been ${status} by ${
      //       user.deactivatedBy || 'an administrator'
      //     }.${suspensionMsg} Please contact support for more information.`,
      //   );
      // }

      // Validate password
      const isMatch = await bcrypt.compare(pass, user.password);
      if (!isMatch) throw new UnauthorizedException('Invalid credentials');

      // Successful login
      const payload = {
        sub: user._id,
        email: user.email,
        role: user.role,
        userId: user._id,
      };

      const userObj = user.toObject() as Record<string, any>;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password, ...userWithoutPassword } = userObj;

      return {
        success: true,
        access_token: this.jwtService.sign(payload),
        user: userWithoutPassword,
      };
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async forgotPassword(email: string) {
    const user = await this.userService.findByEmail(email); // get Mongoose document
    if (!user) throw new NotFoundException('User not found');

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Set OTP and expiration
    user.resetPasswordOtp = otp;
    user.resetPasswordOtpExpires = new Date(Date.now() + 5 * 60 * 1000); // 5 min

    console.log('Saving user with OTP:', user);
    await user.save();

    // Send email
    await this.mailService.sendOtpEmail(user.email, otp);

    return { message: 'OTP sent to your email' };
  }

  // async verifyOtpAndResetPassword(
  //   email: string,
  //   otp: string,
  //   newPassword: string,
  // ) {
  //   const user = await this.userService.findByEmail(email);

  //   if (
  //     !user ||
  //     user.resetPasswordOtp !== otp ||
  //     (user.resetPasswordOtpExpires &&
  //       user.resetPasswordOtpExpires < new Date())
  //   ) {
  //     throw new BadRequestException('Invalid or expired OTP');
  //   }

  //   const hashedPassword = await bcrypt.hash(newPassword, 10);

  //   user.password = hashedPassword;
  //   user.resetPasswordOtp = undefined;
  //   user.resetPasswordOtpExpires = undefined;

  //   await user.save();

  //   return { message: 'Password has been reset successfully' };
  // }

  // Generate a JWT-based reset token
  async verifyOtpAndGetResetToken(email: string, otp: string) {
    const user = await this.userService.findByEmail(email);

    if (
      !user ||
      user.resetPasswordOtp !== otp ||
      (user.resetPasswordOtpExpires &&
        user.resetPasswordOtpExpires < new Date())
    ) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    // Ensure userId is a string
    const userId =
      user._id instanceof Types.ObjectId ? user._id.toString() : user._id;

    // Create JWT reset token (expires in 5 minutes)
    const resetToken = jwt.sign({ userId }, this.JWT_RESET_SECRET, {
      expiresIn: '5m',
    });

    // Clear OTP after generating token
    user.resetPasswordOtp = undefined;
    user.resetPasswordOtpExpires = undefined;
    await user.save();

    return { resetToken };
  }

  // Reset password using JWT reset token
  async setNewPassword(resetToken: string, newPassword: string) {
    if (!resetToken) throw new BadRequestException('Reset token is required');

    let payload: { userId: string };
    try {
      payload = jwt.verify(resetToken, this.JWT_RESET_SECRET) as {
        userId: string;
      };
    } catch (error) {
      throw new BadRequestException(
        'Invalid or expired reset token: ' +
          (error instanceof Error ? error.message : String(error)),
      );
    }

    const user = await this.userService.findById(payload.userId);
    if (!user) {
      throw new BadRequestException('User not found');
    }

    // Hash and update password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;

    await user.save();

    return { message: 'Password has been reset successfully' };
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.userService.findById(userId, true);

    if (!user) throw new UnauthorizedException('User not found');

    const isMatch = await bcrypt.compare(dto.oldPassword, user.password);
    if (!isMatch) throw new UnauthorizedException('Old password is incorrect');

    const hashedPassword = await bcrypt.hash(dto.newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    return { message: 'Password changed successfully' };
  }
}
