import { Module } from '@nestjs/common';
import { AdminJobService } from './job.service';
import { AdminJobController } from './job.controller';
import { AssetModule } from '../../asset/asset.module';
import { AdminJobRequestController } from './jobRequest.controller';
import { AdminJobRequestService } from './jobRequest.service';

@Module({
  controllers: [AdminJobController, AdminJobRequestController],
  providers: [AdminJobService, AdminJobRequestService],
  imports: [AssetModule],
})
export class JobModule {}
