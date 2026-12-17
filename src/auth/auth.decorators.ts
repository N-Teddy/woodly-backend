import { applyDecorators, createParamDecorator, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ApiForbiddenResponse, ApiSecurity } from '@nestjs/swagger';
import type { Request } from 'express';
import { ErrorDto } from '../common/responses.dto.js';

export interface AuthUser {
  userId: number;
}

export interface AuthenticatedRequest extends Request {
  user: AuthUser;
}

export type Access = 'public' | 'admin';
/** Undefined on routes that just need a login. */
export const AccessLevel = Reflector.createDecorator<Access | undefined>();

/** Open to everyone. Routes without this need a login. */
export const Public = () => applyDecorators(AccessLevel('public'), ApiSecurity({}));

export const AdminOnly = () =>
  applyDecorators(AccessLevel('admin'), ApiForbiddenResponse({ type: ErrorDto }));

/** The logged-in user, taken from the token. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthUser =>
    context.switchToHttp().getRequest<AuthenticatedRequest>().user,
);
