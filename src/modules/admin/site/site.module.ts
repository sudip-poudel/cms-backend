import { Module } from '@nestjs/common';
import { AdminSiteService } from './site.service';
import { AdminSiteController } from './site.controller';
import { AuthorizationModule } from '../authorization/auhorization.module';

@Module({
  controllers: [AdminSiteController],
  providers: [AdminSiteService],
  imports: [AuthorizationModule],
})
export class SiteModule {}
