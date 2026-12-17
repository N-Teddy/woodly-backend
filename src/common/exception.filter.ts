import {
  type ArgumentsHost,
  BadRequestException,
  Catch,
  ConflictException,
  type ExceptionFilter,
  HttpException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import { DatabaseError } from 'pg';
import { QueryFailedError } from 'typeorm';
import type { ErrorDto } from './responses.dto.js';

/** Turn PostgreSQL's constraint and input errors into client errors. */
function fromDatabase({ code = '', detail = '' }: DatabaseError): HttpException | undefined {
  if (code === '23505') {
    const columns = /^Key \((.+?)\)=/.exec(detail)?.[1]?.replaceAll('"', '');
    return new ConflictException(`${columns ?? 'Record'} already exists.`);
  }
  if (code === '23503') {
    return detail.includes('still referenced')
      ? new ConflictException('This record is still in use.')
      : new BadRequestException('A referenced record does not exist.');
  }
  // 22xxx: value has the wrong type, length or range; 23502: missing value; 23514: failed CHECK
  if (code.startsWith('22') || code === '23502' || code === '23514') {
    return new BadRequestException('Invalid or missing value.');
  }
  return undefined;
}

function toHttpException(exception: unknown): HttpException | undefined {
  if (exception instanceof HttpException) {
    return exception;
  }
  if (exception instanceof QueryFailedError && exception.driverError instanceof DatabaseError) {
    return fromDatabase(exception.driverError);
  }
  return undefined;
}

/** The validation pipe reports a list of messages, everything else a single one. */
function messageOf(exception: HttpException): string {
  const response = exception.getResponse();
  if (typeof response === 'object' && 'message' in response && Array.isArray(response.message)) {
    return response.message.join(', ');
  }
  return exception.message;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const known = toHttpException(exception);
    if (!known) {
      this.logger.error(exception);
    }

    const response = host.switchToHttp().getResponse<Response>();
    if (response.headersSent) {
      response.destroy();
      return;
    }

    const error = known ?? new InternalServerErrorException('Internal server error.');
    const body: ErrorDto = { error: true, message: messageOf(error) };
    response.status(error.getStatus()).json(body);
  }
}
