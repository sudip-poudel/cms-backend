import { RequestContext } from '@/common/requestContext';
import { ConnectionService } from '@/connection.service';
import { IncidentReport } from '@/entities/incident.entity';
import { Injectable } from '@nestjs/common';
import { ManagerListIncidentQueryDto } from './incident.dto';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { SiteManager } from '@/entities';
import { CustomerUser } from '@/entities/customerUser.entity';

@Injectable()
export class ManagerIncidentService {
  constructor(private connection: ConnectionService) {}

  async findMany(
    ctx: RequestContext,
    managerId: string,
    filter: ManagerListIncidentQueryDto,
  ) {
    const em = this.connection.db(ctx);

    const staffSites = await em.getRepository(SiteManager).find({
      manager: em.getReference(CustomerUser, managerId),
    });

    const siteIds = staffSites.map((ss) => ss.site.id);

    return this.connection.getRepository(ctx, IncidentReport).findAndCount(
      {
        title: filter.search ? { $like: `%${filter.search}%` } : undefined,
        site: { $in: siteIds },
      },
      {
        populate: ['reportedBy', 'site'],
        offset: (filter.take || 0) * (filter.page || 0),
        limit: filter.take,
      },
    );
  }

  async findOne(ctx: RequestContext, id: string, managerId: string) {
    const em = this.connection.db(ctx);

    const staffSites = await em.getRepository(SiteManager).find({
      manager: em.getReference(CustomerUser, managerId),
    });

    const incident = await this.connection
      .getRepository(ctx, IncidentReport)
      .findOne(
        { id, site: { $in: staffSites.map((ss) => ss.site.id) } },
        {
          populate: ['reportedBy', 'site'],
        },
      );

    if (!incident) {
      throw new EntityNotFoundException('Incident');
    }

    return incident;
  }
}
