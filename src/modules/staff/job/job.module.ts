import { Module } from '@nestjs/common';
import { StaffJobService } from './job.service';
import { StaffJobController } from './job.controller';
import { AssetModule } from '../../asset/asset.module';

@Module({
  controllers: [StaffJobController],
  providers: [StaffJobService],
  imports: [AssetModule],
})
export class StaffJobModule {}
