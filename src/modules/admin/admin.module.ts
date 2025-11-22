import { Module } from '@nestjs/common';
import { AssetModule } from '../asset/asset.module';
import { UserModule } from './user/user.module';
import { SowModule } from './sow/sow.module';
import { SiteModule } from './site/site.module';
import { JobModule } from './job/job.module';
import { CustomerModule } from './customer/customer.module';

@Module({
  imports: [
    AssetModule,
    CustomerModule,
    UserModule,
    SowModule,
    SiteModule,
    JobModule,
  ],
  controllers: [],
  providers: [],
})
export class AdminModule {}
