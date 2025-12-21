import { Global, Module } from '@nestjs/common';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as pino from 'pino';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { LoggerModule } from 'pino-nestjs';
import { AuthModule } from './modules/auth/auth.module';
import { AssetModule } from './modules/asset/asset.module';
import config, { AppConfig } from './configuration/config';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { AuthGuard } from './common/guards/auth.guard';
import { MailerModule } from '@nestjs-modules/mailer';
import { RedisProvider } from './redis.provider';
import { ConnectionService } from './connection.service';
import { ManagerModule } from './modules/manager/manager.module';
import { AdminModule } from './modules/admin/admin.module';
import { StaffModule } from './modules/staff/staff.module';
import { EntityPatcherService } from './common/entityPatcher.service';
import { OnsignalService } from './common/onsignal.service';

import { BullModule } from '@nestjs/bullmq';
import { EventModule } from './modules/event/event.module';
import { BullBoardModule } from '@bull-board/nestjs';
import { ExpressAdapter } from '@bull-board/express';
import { WorkerModule } from './workers/worker.module';
import * as basicAuth from 'express-basic-auth';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [config],
    }),

    BullModule.forRootAsync({
      useFactory: (configService: ConfigService<AppConfig, true>) => {
        const urlConfig = configService.get('url', { infer: true });
        return {
          connection: {
            url: urlConfig.redisUrl,
          },
        };
      },
      inject: [ConfigService],
    }),

    BullBoardModule.forRootAsync({
      useFactory: (config: ConfigService<AppConfig, true>) => ({
        route: '/queues',
        adapter: ExpressAdapter,
        middleware: basicAuth({
          challenge: true,
          users: { admin: config.get('queueUiPassword', { infer: true }) },
        }),
      }),
      inject: [ConfigService],
    }),

    LoggerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService<AppConfig, true>) => {
        const nodeEnv = configService.get('nodeEnv', { infer: true });

        return {
          pinoHttp: {
            transport:
              nodeEnv === 'dev'
                ? {
                    target: 'pino-pretty',
                    options: {
                      colorize: true,
                      translateTime: 'SYS:standard',
                      ignore: 'pid,hostname,res,req',
                    },
                  }
                : undefined,
            formatters: {
              level: (label) => {
                return { level: label.toUpperCase() };
              },
              bindings: () => ({}),
            },
            level: 'INFO',
            // autoLogging: true,
            serializers: {
              req: () => undefined,
              pid: () => undefined,
              hostname: () => undefined,
              res: () => undefined,
            },
            customProps: (req, res) => ({
              url: req.url,
              method: req.method,
              response: res.statusCode,
            }),
            timestamp: pino.stdTimeFunctions.isoTime,
          },
        };
      },
      inject: [ConfigService],
    }),
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService<AppConfig, true>) => {
        const mailConfig = configService.get('mailConfig', { infer: true });
        return {
          transport: {
            host: mailConfig.host,
            port: mailConfig.port,
            auth: {
              user: mailConfig.user,
              pass: mailConfig.pass,
            },
          },
        };
      },
      inject: [ConfigService],
    }),
    MikroOrmModule.forRoot(),
    AuthModule,
    AssetModule,
    AdminModule,
    EventModule,
    ManagerModule,
    StaffModule,
    WorkerModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    AppService,
    ConnectionService,
    RedisProvider,
    EntityPatcherService,
    OnsignalService,
  ],
  exports: [RedisProvider, ConnectionService, EntityPatcherService],
})
export class AppModule {}
