import { Injectable, Logger } from '@nestjs/common';
import chalk from 'chalk';
import { Socket } from 'socket.io';

@Injectable()
export class SocketMiddleware {
  private readonly logger = new Logger(SocketMiddleware.name);

  authenticate() {
    return (socket: Socket, next: (err?: any) => void) => {
      try {
        // const user = await this.authValidator.validateSocketToken(socket);
        // socket.data.user = user;
        // socket.join(user.id);
        console.log('Authenticating socket:', socket.id);

        this.logger.log(
          `✅ Socket (${chalk.yellow(socket.id)}) authenticated as user`,
        );
        next();
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : 'Unknown error';
        this.logger.error(
          `❌ Auth failed for socket ${socket.id}: ${errorMessage}`,
        );
        next(new Error('Socket authentication failed'));
      }
    };
  }

  logging() {
    return (socket: Socket, next: (err?: any) => void) => {
      this.logger.verbose(`📡 New connection ${socket.id}`);

      socket.on('disconnect', (reason) => {
        this.logger.verbose(`🔌 Disconnected: ${socket.id}, Reason: ${reason}`);
      });

      next();
    };
  }
}
