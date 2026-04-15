import {
  Injectable,
  NotFoundException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Message, MessageDocument } from './schemas/message.schema';
import { SmsGateway } from './sms.gateway';
import { User } from '../user/schemas/user.schema';
import { Profile } from '../user/schemas/profile.schema';

@Injectable()
export class WebsocketService {
  constructor(
    @Inject(forwardRef(() => SmsGateway))
    private gateway: SmsGateway,
    @InjectModel(Message.name) private messageModel: Model<MessageDocument>,
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Profile.name) private profileModel: Model<Profile>,
  ) {}

  async saveMessage(
    currentUserId: string,
    payload: { to: string; text: string; type: string },
  ) {
    try {
      const currentUserIdExist = await this.userModel.findById(currentUserId);
      if (!currentUserIdExist) {
        throw new NotFoundException('Current user not found');
      }
      const toUserIdExist = await this.userModel.findById(payload.to);
      if (!toUserIdExist) {
        throw new NotFoundException('Recipient user not found');
      }

      // Save to database
      const doc = new this.messageModel({
        from: currentUserId,
        to: payload.to,
        text: payload.text,
        type: payload.type,
      });
      const saved = await doc.save();

      return saved;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      throw new NotFoundException('Error saving message', errorMessage);
    }
  }

  async getMessagesForUser(currentUserId: string, user: string) {
    const currentUserIdExist = await this.userModel.findById(currentUserId);
    if (!currentUserIdExist) {
      throw new NotFoundException('Current user not found');
    }
    const toUserIdExist = await this.userModel.findById(user);
    if (!toUserIdExist) {
      throw new NotFoundException('Recipient user not found');
    }
    return this.messageModel
      .find({ $or: [{ from: currentUserId }, { to: user }] })
      .sort({ createdAt: 1 })
      .exec();
  }

  async getAllMessages(userId: string) {
    const sms = await this.messageModel
      .find({
        $or: [{ from: userId }, { to: userId }],
      })
      .sort({ createdAt: 1 });

    const userOrder: string[] = [];
    const seen = new Set<string>();

    for (let i = sms.length - 1; i >= 0; i--) {
      const m = sms[i];
      const otherUser =
        m.from.toString() === userId ? m.to.toString() : m.from.toString();

      if (!seen.has(otherUser)) {
        seen.add(otherUser);
        userOrder.push(otherUser);
      }
    }

    // --- fetch all users ---
    const users = await this.userModel
      .find({
        _id: { $in: userOrder },
      })
      .lean();

    // --- fetch all profiles ---
    const profiles = await this.profileModel.find({
      userId: { $in: users.map((u) => u._id) },
    });

    // --- map profile by userId ---
    const profileMap = new Map<string, any>();
    profiles.forEach((p) => {
      profileMap.set(p.userId.toString(), p);
    });

    const mergedUsers = userOrder
      .map((id) => {
        const user = users.find((u) => u._id.toString() === id);
        const profile = profileMap.get(id);
        if (!user) return null;

        return {
          _id: user._id,
          fullName: user.fullName,
          email: user.email,
          profileImage: profile?.imageUrl,
        };
      })
      .filter(Boolean);

    return mergedUsers;
  }
}
