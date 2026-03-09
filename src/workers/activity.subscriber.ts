import { Activity, Job, User } from '@/entities';
import { JobCreatedEvent } from '@/modules/event/payloads';
import { JobAssignedEvent } from '@/modules/event/payloads/jobAssigned.event';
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

    this.em.create(Activity<'jobCreated'>, {
      title: 'Job Created',
      type: 'jobCreated',
      description: `${user.fullName} created job ${job.title}.`,
      user: user.id,
      customer: job.site?.$.customer.id,
    });

    await this.em.flush();
  }

  async onJobAssigned(payload: JobAssignedEvent) {
    const jobId = payload.jobId;
    const userId = payload.userId;
    const fromUserId = payload.fromUserId;
    const toUserId = payload.toUserId;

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

    const fromUser = await this.em.getRepository(User).findOne(
      { id: fromUserId },
      {
        fields: ['id', 'fullName'],
      },
    );

    const toUser = await this.em.getRepository(User).findOne(
      { id: toUserId },
      {
        fields: ['id', 'fullName'],
      },
    );

    if (!toUser) {
      return;
    }

    this.em.create(Activity<'jobAssigned'>, {
      title: 'Job Assigned',
      type: 'jobAssigned',
      description: `${user.fullName} assigned job ${job.title} to ${toUser.fullName} ${
        fromUser ? `removing ${fromUser.fullName}` : ''
      }.`,
      user: user.id,
      customer: job.site?.$.customer.id,
    });

    await this.em.flush();
  }
}
