import { Module } from '@nestjs/common';
import { AdminJobService } from './job.service';
import { AdminJobController } from './job.controller';
import { AssetModule } from '../../asset/asset.module';

@Module({
  controllers: [AdminJobController],
  providers: [AdminJobService],
  imports: [AssetModule],
})
export class JobModule {}
