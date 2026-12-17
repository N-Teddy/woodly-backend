import { randomUUID } from 'node:crypto';
import { rm } from 'node:fs';
import { join } from 'node:path';
import {
  applyDecorators,
  BadRequestException,
  type CallHandler,
  type ExecutionContext,
  Injectable,
  Logger,
  type NestInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface.js';
import { ApiConsumes } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { diskStorage } from 'multer';
import type { Observable } from 'rxjs';

export const uploadsDir = join(import.meta.dirname, '../../uploads');

// The extension comes from this list, never from the client, so an upload cannot be served as HTML
const extensions = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/gif', '.gif'],
  ['image/webp', '.webp'],
  ['image/avif', '.avif'],
]);

const imageOptions: MulterOptions = {
  storage: diskStorage({
    destination: uploadsDir,
    filename: (_request, file, done) => {
      done(null, `${randomUUID()}${extensions.get(file.mimetype) ?? ''}`);
    },
  }),
  fileFilter: (_request, file, done) => {
    const error = extensions.has(file.mimetype)
      ? null
      : new BadRequestException('Only JPEG, PNG, GIF, WebP and AVIF images are allowed.');
    done(error, !error);
  },
  limits: { fileSize: 5 * 1024 * 1024 },
};

/** Delete the uploaded files when the request ends up rejected. */
@Injectable()
class DiscardRejectedFiles implements NestInterceptor {
  private readonly logger = new Logger(DiscardRejectedFiles.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const { file, files } = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const uploaded = [file, ...(Array.isArray(files) ? files : [])];

    response.on('finish', () => {
      if (response.statusCode < 400) {
        return;
      }
      for (const { path } of uploaded.filter((item) => item !== undefined)) {
        // force: Nest itself removes the files of a request that fails validation
        rm(path, { force: true }, (error) => {
          if (error) {
            this.logger.error(error);
          }
        });
      }
    });
    return next.handle();
  }
}

export const UploadImage = (field: string) =>
  applyDecorators(
    UseInterceptors(FileInterceptor(field, imageOptions), DiscardRejectedFiles),
    ApiConsumes('multipart/form-data'),
  );

export const UploadImages = (field: string, maximum: number) =>
  applyDecorators(
    UseInterceptors(FilesInterceptor(field, maximum, imageOptions), DiscardRejectedFiles),
    ApiConsumes('multipart/form-data'),
  );
