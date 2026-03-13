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

      case 'jobUpdated':
        await this.activitSubscriber.onJobUpdated(
          job.data as ActivityEventsMap['jobUpdated'],
        );
        break;

      case 'jobAssigned':
        await this.activitSubscriber.onJobAssigned(
          job.data as ActivityEventsMap['jobAssigned'],
        );
        break;

      case 'jobDeleted':
        await this.activitSubscriber.onJobDeleted(
          job.data as ActivityEventsMap['jobDeleted'],
        );
        break;

      case 'customerCreated':
        await this.activitSubscriber.onCustomerCreated(
          job.data as ActivityEventsMap['customerCreated'],
        );
        break;

      case 'customerUpdated':
        await this.activitSubscriber.onCustomerUpdated(
          job.data as ActivityEventsMap['customerUpdated'],
        );
        break;

      case 'customerDeleted':
        await this.activitSubscriber.onCustomerDeleted(
          job.data as ActivityEventsMap['customerDeleted'],
        );
        break;

      case 'siteCreated':
        await this.activitSubscriber.onSiteCreated(
          job.data as ActivityEventsMap['siteCreated'],
        );
        break;

      case 'siteUpdated':
        await this.activitSubscriber.onSiteUpdated(
          job.data as ActivityEventsMap['siteUpdated'],
        );
        break;

      case 'siteDeleted':
        await this.activitSubscriber.onSiteDeleted(
          job.data as ActivityEventsMap['siteDeleted'],
        );
        break;

      case 'incidentCreated':
        await this.activitSubscriber.onIncidentCreated(
          job.data as ActivityEventsMap['incidentCreated'],
        );
        break;

      case 'incidentUpdated':
        await this.activitSubscriber.onIncidentUpdated(
          job.data as ActivityEventsMap['incidentUpdated'],
        );
        break;

      case 'incidentDeleted':
        await this.activitSubscriber.onIncidentDeleted(
          job.data as ActivityEventsMap['incidentDeleted'],
        );
        break;

      case 'managerCreated':
        await this.activitSubscriber.onManagerCreated(
          job.data as ActivityEventsMap['managerCreated'],
        );
        break;

      case 'managerUpdated':
        await this.activitSubscriber.onManagerUpdated(
          job.data as ActivityEventsMap['managerUpdated'],
        );
        break;

      case 'managerDeleted':
        await this.activitSubscriber.onManagerDeleted(
          job.data as ActivityEventsMap['managerDeleted'],
        );
        break;

      case 'cleanerCreated':
        await this.activitSubscriber.onCleanerCreated(
          job.data as ActivityEventsMap['cleanerCreated'],
        );
        break;

      case 'cleanerUpdated':
        await this.activitSubscriber.onCleanerUpdated(
          job.data as ActivityEventsMap['cleanerUpdated'],
        );
        break;

      case 'cleanerDeleted':
        await this.activitSubscriber.onCleanerDeleted(
          job.data as ActivityEventsMap['cleanerDeleted'],
        );
        break;

      case 'customerUserCreated':
        await this.activitSubscriber.onCustomerUserCreated(
          job.data as ActivityEventsMap['customerUserCreated'],
        );
        break;

      case 'customerUserUpdated':
        await this.activitSubscriber.onCustomerUserUpdated(
          job.data as ActivityEventsMap['customerUserUpdated'],
        );
        break;

      case 'customerUserDeleted':
        await this.activitSubscriber.onCustomerUserDeleted(
          job.data as ActivityEventsMap['customerUserDeleted'],
        );
        break;

      case 'userDeleted':
        await this.activitSubscriber.onUserDeleted(
          job.data as ActivityEventsMap['userDeleted'],
        );
        break;

      default:
        break;
    }
  }
}
