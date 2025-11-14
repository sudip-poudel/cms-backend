import { JobController } from '@/modules/job/job.controller';
import { JobService } from '@/modules/job/job.service';
import { Module } from '@nestjs/common';

@Module({
  imports: [],
  controllers: [JobController],
  providers: [JobService],
})
export class ManagerJobModule {}
