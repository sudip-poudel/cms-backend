import { RequestContext } from '@/common/requestContext';
import { ConnectionService } from '@/connection.service';
import { AdminListJobRequestQueryDto, JobRequestDto } from './job.dto';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { SiteManager, Site, CustomerUser, JobRequest } from '@/entities';
import { Injectable } from '@nestjs/common';

@Injectable()
export class AdminJobRequestService {
  constructor(private connection: ConnectionService) {}

  async findMany(ctx: RequestContext, filters: AdminListJobRequestQueryDto) {
    const em = this.connection.db(ctx);

    return em.findAndCount(
      JobRequest,
      {
        site: filters.siteId,
        isApproved: filters.isApproved,
        title: filters.search ? { $ilike: `%${filters.search}%` } : undefined,
      },
      {
        limit: filters.take,
        offset: (filters.take || 0) * (filters.page || 0),
        populate: ['site.location', 'requestedBy'],
      },
    );
  }

  async findOne(ctx: RequestContext, id: string) {
    const em = this.connection.db(ctx);

    const jobRequest = await em.findOne(
      JobRequest,
      { id },
      { populate: ['site.location', 'requestedBy.customer'] },
    );

    if (!jobRequest) {
      throw new EntityNotFoundException('Job Request');
    }

    return jobRequest;
  }

  async requestJob(
    ctx: RequestContext,
    managerId: string,
    data: JobRequestDto,
  ) {
    const em = this.connection.db(ctx);

    const checkSite = await em.findOne(SiteManager, {
      site: em.getReference(Site, data.siteId),
      manager: em.getReference(CustomerUser, managerId),
    });

    if (!checkSite) {
      throw new EntityNotFoundException('Manager Site');
    }

    const jobRequest = em.create(JobRequest, {
      title: data.title,
      description: data.description,
      startAt: data.startAt,
      requestedBy: em.getReference(CustomerUser, managerId),
      site: em.getReference(Site, data.siteId),
    });

    await em.persistAndFlush(jobRequest);
  }
}
