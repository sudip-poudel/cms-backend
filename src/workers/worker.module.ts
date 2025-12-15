import { Module } from '@nestjs/common';
import { ActivityWorker } from './activity.worker';
import { ActivitySubscriber } from './activity.subscriber';

@Module({
  imports: [],
  controllers: [],
  providers: [ActivityWorker, ActivitySubscriber],
})
export class WorkerModule {}
