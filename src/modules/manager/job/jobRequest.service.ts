import { RequestContext } from '@/common/requestContext';
import { ConnectionService } from '@/connection.service';
import { JobRequestDto, ManagerListJobRequestQueryDto } from './job.dto';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { SiteManager, Site, CustomerUser, JobRequest } from '@/entities';
import { Injectable } from '@nestjs/common';

@Injectable()
export class JobRequestService {
  constructor(private connection: ConnectionService) {}

  async jobRequests(
    ctx: RequestContext,
    managerId: string,
    filters: ManagerListJobRequestQueryDto,
  ) {
    const em = this.connection.db(ctx);

    const assignedSites = await em.find(SiteManager, {
      manager: em.getReference(CustomerUser, managerId),
    });

    return em.findAndCount(
      JobRequest,
      {
        isApproved: filters.isApproved,
        requestedBy: em.getReference(CustomerUser, managerId),
        site: { $in: assignedSites.map((s) => s.site) },
      },
      {
        limit: filters.take,
        offset: (filters.take || 0) * (filters.page || 0),
        populate: ['site.location', 'requestedBy'],
      },
    );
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
