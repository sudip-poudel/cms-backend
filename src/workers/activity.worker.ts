import { ACTIVITY_QUEUE } from '@/common/constants/constants';
import { ActivityEvents, ActivityEventsMap } from '@/modules/event/payloads';
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { ActivitySubscriber } from './activity.subscriber';

@Processor(ACTIVITY_QUEUE)
export class ActivityWorker extends WorkerHost {
  constructor(private activitSubscriber: ActivitySubscriber) {
    super();
  }

  process(job: Job<ActivityEvents, any, keyof ActivityEventsMap>): any {
    switch (job.name) {
      case 'jobCreated':
        break;
      default:
        break;
    }
  }
}
