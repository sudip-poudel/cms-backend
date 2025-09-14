import { Module } from '@nestjs/common';
import { JobService } from './job.service';
import { JobController } from './job.controller';
import { AssetModule } from '../asset/asset.module';

@Module({
  controllers: [JobController],
  providers: [JobService],
  imports: [AssetModule],
})
export class JobModule {}
