import { Module } from '@nestjs/common';
import { AdminJobService } from './job.service';
import { AdminJobController } from './job.controller';
import { AssetModule } from '../../asset/asset.module';
import { AdminJobRequestController } from './jobRequest.controller';
import { AdminJobRequestService } from './jobRequest.service';
import { AuthorizationModule } from '../authorization/auhorization.module';

@Module({
  controllers: [AdminJobController, AdminJobRequestController],
  providers: [AdminJobService, AdminJobRequestService],
  imports: [AssetModule, AuthorizationModule],
})
export class JobModule {}
