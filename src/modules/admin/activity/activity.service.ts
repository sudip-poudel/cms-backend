import { dateFilter } from '@/common/utils/dateFilter';
import { ConnectionService } from '@/connection.service';
import { Activity } from '@/entities/activity.entity';
import { TActivity, UserRole } from '@/entities/types';
import { Injectable } from '@nestjs/common';
import { ListActivityQueryDto } from './activity.dto';
import { UserRequestContext } from '@/common/decorators/ctx.decorator';
import { SiteManager } from '@/entities';

@Injectable()
export class AdminActivityService {
  constructor(private connection: ConnectionService) {}

  async findMany(ctx: UserRequestContext, filter: ListActivityQueryDto) {
    let siteIds: string[] = [];

    if (ctx.data.type === UserRole.MANAGER) {
      siteIds = await this.connection
        .getRepository(ctx, SiteManager)
        .find({
          manager: {
            user: ctx.data.userId,
          },
        })
        .then((siteManagers) => siteManagers.map((sm) => sm.site.id));

      if (filter.siteId && !siteIds.includes(filter.siteId)) {
        filter.siteId = undefined;
      }
    }

    return this.connection.getRepository(ctx, Activity<TActivity>).findAndCount(
      {
        description: filter.search
          ? { $ilike: `%${filter.search}%` }
          : undefined,
        type: filter.type ? { $in: filter.type } : undefined,
        customer: filter.customerId,
        site: filter.siteId ? filter.siteId : { id: { $in: siteIds } },
        job: filter.jobId,
        user: filter.userId,
        createdAt: dateFilter(filter.dateFrom, filter.dateTo),
      },
      {
        populate: ['user', 'customer'],
        orderBy: { createdAt: 'DESC' },
        limit: filter.take,
        offset: (filter.take || 0) * (filter.page || 0),
      },
    );
  }
}
