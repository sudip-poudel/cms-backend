import { Module } from '@nestjs/common';
import { ActivityWorker } from './activity.worker';

@Module({
  imports: [],
  controllers: [],
  providers: [ActivityWorker],
})
export class WorkerModule {}
