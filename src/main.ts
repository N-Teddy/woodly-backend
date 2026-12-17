import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { AppModule } from './app.module.js';
import { uploadsDir } from './common/image-upload.js';
import { ErrorDto } from './common/responses.dto.js';
import type { Env } from './config/env.js';

const app = await NestFactory.create<NestExpressApplication>(AppModule);

app.setGlobalPrefix('api');
app.enableCors({
  origin: 'http://localhost:3000', // the Next.js app
  methods: ['GET', 'POST', 'DELETE', 'PUT'],
  credentials: true,
});
app.useStaticAssets(uploadsDir, {
  prefix: '/uploads/',
  setHeaders: (response: Response) => {
    response.set('X-Content-Type-Options', 'nosniff');
  },
});

if (process.env.NODE_ENV !== 'production') {
  const config = new DocumentBuilder()
    .setTitle('Woodly API')
    .setDescription('Log in with /api/auth/login, then paste the token under "Authorize".')
    .setVersion('2.0')
    .addBearerAuth()
    .addSecurityRequirements('bearer')
    .addGlobalResponse({ status: 'default', description: 'Any error', type: ErrorDto })
    .build();
  SwaggerModule.setup('api/docs', app, () => SwaggerModule.createDocument(app, config));
}

// Nest only answers for /api; registered after its routes, this covers everything else
await app.init();
app.use((_request: Request, response: Response) => {
  const body: ErrorDto = { error: true, message: 'Not found.' };
  response.status(404).json(body);
});

const port = app.get<ConfigService<Env, true>>(ConfigService).get('PORT', { infer: true });
await app.listen(port);
new Logger('Main').log(`Server is running on port ${port}`);
