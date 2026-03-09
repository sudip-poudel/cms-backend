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

  async process(job: Job<ActivityEvents, any, keyof ActivityEventsMap>) {
    switch (job.name) {
      case 'jobCreated':
        await this.activitSubscriber.onJobCreated(
          job.data as ActivityEventsMap['jobCreated'],
        );
        break;

      case 'jobAssigned':
        await this.activitSubscriber.onJobAssigned(
          job.data as ActivityEventsMap['jobAssigned'],
        );
        break;
      default:
        break;
    }
  }
}
