import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { ensureAdminSeed } from './common/seed/admin.seed';
import { ConfigService } from '@nestjs/config';
import { AppConfig } from './configuration/config';
import { EntityManager } from '@mikro-orm/postgresql';
@Injectable()
export class AppService implements OnApplicationBootstrap {
  constructor(
    private em: EntityManager,
    private configService: ConfigService<AppConfig, true>,
  ) {}
  async onApplicationBootstrap() {
    await ensureAdminSeed(this.em, this.configService);
  }
}
