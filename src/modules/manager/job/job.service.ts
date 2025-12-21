import { EntityManager } from '@mikro-orm/core';
import { Injectable } from '@nestjs/common';
import { CustomerUser, Job, JobRequest, Site, SiteManager } from '@/entities';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { ListJobQueryDto } from '@/modules/admin/job/job.dto';
import { ConfigService } from '@nestjs/config';
import { AppConfig } from '@/configuration/config';
import { sign } from 'jsonwebtoken';
import { dateFilter } from '@/common/utils/dateFilter';
import { RequestContext } from '@/common/requestContext';
import { JobRequestDto } from './job.dto';
import { ConnectionService } from '@/connection.service';

@Injectable()
export class ManagerJobService {
  constructor(
    private readonly em: EntityManager,
    private readonly config: ConfigService<AppConfig, true>,
    private readonly connection: ConnectionService,
  ) {}
  async findMany(customerId: string, filters: ListJobQueryDto) {
    return this.em.findAndCount(
      Job,
      {
        site: {
          customer: customerId,
        },
        status: { $in: filters.status },
        startAt: dateFilter(filters.dateFrom, filters.dateTo),
        title: filters.search ? { $like: `%${filters.search}%` } : undefined,
      },
      {
        populate: ['site.location', 'site.customer', 'createdBy', 'assignedTo'],
        orderBy: { createdAt: 'DESC' },
        limit: filters.take,
        offset: (filters.take || 0) * (filters.page || 0),
      },
    );
  }

  async findOne(id: string, cutomerId: string) {
    const job = await this.em.findOne(
      Job,
      {
        id,
        site: {
          customer: cutomerId,
        },
      },
      {
        populate: [
          'site.customer',
          'site.location',
          'checklists.attachments',
          'assignedTo',
        ],
      },
    );
    if (!job) {
      throw new EntityNotFoundException('Job');
    }
    return job;
  }

  generateQrToken(customerId: string) {
    const secret = this.config.get('jwtSecret', { infer: true });
    const token = sign(customerId, secret);

    return token;
  }
}
