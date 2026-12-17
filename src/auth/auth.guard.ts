import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service.js';
import { AccessLevel, type AuthenticatedRequest, type AuthUser } from './auth.decorators.js';

/** Runs on every route: a login is required unless the route is marked @Public(). */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    private readonly users: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const access = this.reflector.getAllAndOverride(AccessLevel, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (access === 'public') {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    request.user = await this.verify(request.headers.authorization);

    // Checked in the database, so removing an admin takes effect immediately
    if (access === 'admin' && !(await this.users.isAdmin(request.user.userId))) {
      throw new ForbiddenException('Admin access required.');
    }
    return true;
  }

  private async verify(header = ''): Promise<AuthUser> {
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedException('Unauthorized access.');
    }

    try {
      const { userId } = await this.jwt.verifyAsync<AuthUser>(token);
      return { userId };
    } catch {
      throw new UnauthorizedException('Invalid or expired token.');
    }
  }
}
