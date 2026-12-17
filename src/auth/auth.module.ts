import { type MiddlewareConsumer, Module, type NestModule } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { rateLimit } from 'express-rate-limit';
import type { ErrorDto } from '../common/responses.dto.js';
import { env } from '../config/env.js';
import { UsersModule } from '../users/users.module.js';
import { AdminController } from './admin.controller.js';
import { AuthController } from './auth.controller.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';

const tooManyLogins: ErrorDto = {
  error: true,
  message: 'Too many failed logins. Try again later.',
};

// shortcut: counts failed logins in this process's memory, use a shared store when running several instances
const limitFailedLogins = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: tooManyLogins,
});

@Module({
  imports: [
    UsersModule,
    JwtModule.register({ secret: env.JWT_SECRET, signOptions: { expiresIn: '1h' } }),
  ],
  controllers: [AuthController, AdminController],
  providers: [AuthService, { provide: APP_GUARD, useClass: AuthGuard }],
})
export class AuthModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(limitFailedLogins).forRoutes('auth/login', 'admin/login');
  }
}
