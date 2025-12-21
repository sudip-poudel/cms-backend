import { Module } from '@nestjs/common';
import { AssetModule } from '../asset/asset.module';
import { UserModule } from './user/user.module';
import { SowModule } from './sow/sow.module';
import { SiteModule } from './site/site.module';
import { JobModule } from './job/job.module';
import { AdminCustomerModule } from './customer/customer.module';
import { IncidentModule } from './incident/incident.module';

@Module({
  imports: [
    AssetModule,
    AdminCustomerModule,
    UserModule,
    SowModule,
    SiteModule,
    JobModule,
    IncidentModule,
  ],
  controllers: [],
  providers: [],
})
export class AdminModule {}
