import { EntityManager } from '@mikro-orm/core';
import { Injectable } from '@nestjs/common';
import { Job } from '@/entities';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { ListJobQueryDto } from '@/modules/job/job.dto';
import { CustomerUser } from '@/entities/customerUser.entity';

@Injectable()
export class CustomerJobService {
  constructor(private readonly em: EntityManager) {}

  async findMany(customerId: string, filters: ListJobQueryDto) {
    return this.em.findAndCount(
      Job,
      {
        site: {
          customer: this.em.getReference(CustomerUser, customerId),
        },
        assignedTo: filters.staffId,
        title: filters.search ? { $like: `%${filters.search}%` } : undefined,
      },
      {
        populate: ['site.location', 'assignedTo', 'site.customer', 'createdBy'],
        orderBy: { createdAt: 'DESC' },
        limit: filters.take,
        offset: (filters.take || 0) * (filters.page || 0),
      },
    );
  }

  async findOne(id: string) {
    const job = await this.em.findOne(
      Job,
      { id },
      {
        populate: [
          'site.customer',
          'assignedTo',
          'site.location',
          'checklists.attachments',
        ],
      },
    );
    if (!job) {
      throw new EntityNotFoundException('Job');
    }
    return job;
  }
}
