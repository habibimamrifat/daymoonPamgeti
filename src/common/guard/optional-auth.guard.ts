/* eslint-disable @typescript-eslint/no-unused-vars */
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthUser } from 'src/modules/auth/jwt.strategy';

@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{
      user?: AuthUser;
      headers: {
        authorization?: string;
      };
    }>();
    const authHeader = request.headers['authorization'];

    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      try {
        const payload: AuthUser = this.jwtService.verify(token, {
          secret: process.env.JWT_SECRET,
        });
        request.user = payload; // attach user
      } catch (err) {
        request.user = undefined; // invalid token → treat as guest
      }
    } else {
      request.user = undefined; // no token → guest
    }

    return true; // always allow
  }
}
