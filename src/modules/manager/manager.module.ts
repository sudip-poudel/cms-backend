import { Module } from '@nestjs/common';
import { ManagerJobController } from './job/job.controller';
import { ManagerJobService } from './job/job.service';

@Module({
  imports: [],
  controllers: [ManagerJobController],
  providers: [ManagerJobService],
})
export class ManagerModule {}
