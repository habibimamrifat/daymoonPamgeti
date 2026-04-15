import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable, Logger } from '@nestjs/common';
import { WebsocketService } from './websocket.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { User } from '../user/schemas/user.schema';
import { Model } from 'mongoose';

@WebSocketGateway({
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
    credentials: true,
  },
})
@Injectable()
export class SmsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;
  private logger = new Logger('SmsGateway');
  private connectedUsers = new Map<string, string>();
  private cache = new Map<string, string>();
  private allUsers = new Map<string, { socketId: string; userId: string }>();

  constructor(
    private readonly chatService: WebsocketService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @InjectModel(User.name) private userModel: Model<User>,
  ) {}

  async handleConnection(client: Socket) {
    const token =
      (client.handshake.headers.cookie as string) ||
      (client.handshake.query.token as string);
    if (!token) {
      client.emit('error', { message: 'Authentication token is required' });
      client.disconnect();
      return;
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not defined');
    }

    try {
      const decoded: Awaited<Record<string, any>> =
        await this.jwtService.verifyAsync(token, {
          secret: this.configService.getOrThrow<string>('JWT_SECRET'),
        });
      if (!decoded || !decoded.sub) {
        client.emit('error', { message: 'Invalid token payload' });
        client.disconnect();
        return;
      }
      const user = await this.userModel.findById(decoded.sub).exec();
      if (!user) {
        client.emit('error', { message: 'User not found.' });
        client.disconnect();
        return;
      }

      this.connectedUsers.set(user.id, client.id);
      this.cache.set(client.id, user.id);
      this.cache.set(user.id, client.id);
      this.allUsers.set('online', {
        socketId: client.id,
        userId: user.id,
      });
      this.logger.log(`User ${user.id} connected with socket ID ${client.id}`);
      console.log('list of online: ', this.allUsers.get('online'));
      // client.join(`${this.userIdSocketId.get(user.id)}-${this.socketIdUserId.get(client.id)}`);
    } catch (error) {
      console.error('Authentication error:', error);
      client.emit('error', { message: 'Invalid or expired token' });
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    this.cache.delete(client.id);
    client.disconnect(true);
  }

  sendMessageToUser(toUserId: string, message: any) {
    if (!this.server) return; // server not initialized
    this.server.to(toUserId).emit('receive_message', message);
  }

  @SubscribeMessage('send_message')
  async handleMessage(
    @MessageBody()
    data: {
      toUserId: string;
      content: string;
      type: string;
    },
    @ConnectedSocket() client: Socket,
  ) {
    const receiveSocketId: string = this.cache.get(data.toUserId) as string;
    const senderUserId: string = this.cache.get(client.id) as string;

    if (!receiveSocketId || !data.content) {
      client.emit('error', { message: 'Invalid message payload' });
      return;
    }

    try {
      // Save message in the database
      await this.chatService.saveMessage(senderUserId, {
        to: data.toUserId,
        text: data.content,
        type: data.type,
      });

      // Emit message to the receiver
      this.server.to(receiveSocketId).emit('receive_message', {
        fromUserId: senderUserId,
        content: data.content,
        type: data.type,
      });

      // client.to

      // Emit back to sender for confirmation
      client.emit('receive_message', data);
    } catch (error) {
      console.error('Error saving message:', error);
      client.emit('error', { message: 'Failed to save message' });
    }
  }
}
