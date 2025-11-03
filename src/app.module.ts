import { Global, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as pino from 'pino';
import { UserModule } from './modules/user/user.module';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { LoggerModule } from 'pino-nestjs';
import { AuthModule } from './modules/auth/auth.module';
import { AssetModule } from './modules/asset/asset.module';
import config, { AppConfig } from './configuration/config';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { AuthGuard } from './common/guards/auth.guard';
import { SowModule } from './modules/sow/sow.module';
import { SiteModule } from './modules/site/site.module';
import { JobModule } from './modules/job/job.module';
import { MailerModule } from '@nestjs-modules/mailer';
import { RedisProvider } from './redis.provider';
import { CustomerModule } from './modules/customer/customer.module';
import { ConnectionService } from './connection.service';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';
import * as path from 'path';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [config],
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
    MikroOrmModule.forRootAsync({
      useFactory: (configService: ConfigService<AppConfig, true>) => {
        const dbConfig = configService.get('url', { infer: true });
        return {
          driver: PostgreSqlDriver,
          clientUrl: dbConfig.dbUrl,
          dbName: 'cmsdb',
          entities: ['./dist/entities/**/*.entity.js'],
          entitiesTs: ['./src/entities/**/*.entity.ts'],
          synchronize: false,
          debug: true,
          migrations: {
            path: path.join(__dirname, '..', 'dist', 'migrations'),
            pathTs: path.join(__dirname, 'migrations'),
            allOrNothing: true,
            transactional: true,
          },
        };
      },
      inject: [ConfigService],
      driver: PostgreSqlDriver,
    }),
    UserModule,
    AuthModule,
    AssetModule,
    SowModule,
    SiteModule,
    JobModule,
    CustomerModule,
  ],
  controllers: [AppController],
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
  ],
  exports: [RedisProvider, ConnectionService],
})
export class AppModule {}
