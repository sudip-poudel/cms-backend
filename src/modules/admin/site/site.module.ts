import { Module } from '@nestjs/common';
import { AdminSiteService } from './site.service';
import { AdminSiteController } from './site.controller';

@Module({
  controllers: [AdminSiteController],
  providers: [AdminSiteService],
})
export class SiteModule {}
