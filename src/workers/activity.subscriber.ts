import { Activity, Job, User } from '@/entities';
import { JobCreatedEvent } from '@/modules/event/payloads';
import { EntityManager } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';

@Injectable()
export class ActivitySubscriber {
  constructor(private readonly em: EntityManager) {}

  async onJobCreated(payload: JobCreatedEvent) {
    const jobId = payload.jobId;
    const userId = payload.userId;

    const job = await this.em.getRepository(Job).findOne(
      { id: jobId },
      {
        populate: ['site.customer'],
      },
    );

    if (!job) {
      return;
    }

    const user = await this.em.getRepository(User).findOne(
      { id: userId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!user) {
      return;
    }

    const activity = this.em.create(Activity<'jobCreated'>, {
      title: 'Job Created',
      type: 'jobCreated',
      description: `${user.fullName} created job ${job.title}.`,
      user: user.id,
      customer: job.site?.$.customer.id,
    });

    await this.em.flush();
  }
}
