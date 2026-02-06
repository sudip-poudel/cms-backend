import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppConfig } from './configuration/config';
import { Logger } from 'pino-nestjs';
import cookieParser from 'cookie-parser';
import {
  HttpException,
  HttpStatus,
  Logger as NestLogger,
} from '@nestjs/common';
import cors from 'cors';
import multer from 'multer';
import { ValidationPipe } from '@nestjs/common';
import { ValidationException } from './common/error/common.errors';
import { ResponseInterceptor } from './common/interceptor/response.interceptor';
import { apiReference } from '@scalar/nestjs-api-reference';
import basicAuth from 'express-basic-auth';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  const configService = app.get(ConfigService<AppConfig, true>);

  app.useLogger(app.get(Logger));

  const config = new DocumentBuilder()
    .setTitle('CMS Api')
    .addBearerAuth()
    .build();

  const documentFactory = SwaggerModule.createDocument(app, config);

  app.use(
    [`/api`, `/api-json`],
    basicAuth({
      users: { admin: configService.get('docsPassword') },
      challenge: true,
    }),
  );

  SwaggerModule.setup('/api', app, documentFactory, {
    swaggerUiEnabled: false,
    jsonDocumentUrl: '/api-json',
    customSiteTitle: 'Merchant API Reference',
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  app.use(
    '/api',
    apiReference({
      content: documentFactory,
      persistAuth: true,
    }),
  );

  // app.use('/api-json', (_req, res) => {
  //   res.json(documentFactory);
  // });

  app.use(
    cors({
      origin: configService.get('corsOrigin', { infer: true }),
      credentials: true,
    }),
  );

  app.useGlobalInterceptors(new ResponseInterceptor(app.get(Reflector)));

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      exceptionFactory: (errors) => {
        const validationErrors = new ValidationException(errors);
        NestLogger.error(validationErrors.message(), 'Validation Error');

        throw new HttpException(
          {
            statusCode: HttpStatus.NOT_ACCEPTABLE,
            message: validationErrors.message(),
          },
          HttpStatus.NOT_ACCEPTABLE,
        );
      },
    }),
  );

  app.use(cookieParser());
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap().catch((err) => {
  console.error('Error during application bootstrap:', err);
  process.exit(1);
});
