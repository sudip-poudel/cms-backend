import { dateFilter } from '@/common/utils/dateFilter';
import { ConnectionService } from '@/connection.service';
import { Activity } from '@/entities/activity.entity';
import { TActivity } from '@/entities/types';
import { Injectable } from '@nestjs/common';
import { ListActivityQueryDto } from './activity.dto';
import { AuthorizationService } from '../authorization/auhorization.service';
import { RequestContext } from '@/common/requestContext';

@Injectable()
export class AdminActivityService {
  constructor(
    private connection: ConnectionService,
    private authZ: AuthorizationService,
  ) {}

  async findMany(
    ctx: RequestContext,
    userId: string,
    filter: ListActivityQueryDto,
  ) {
    const customerScope = await this.authZ.getCustomerScope(ctx, userId);

    if (filter.siteId) {
      if (
        !customerScope.all &&
        !customerScope.customerIds.includes(filter.siteId)
      ) {
        filter.siteId = undefined;
      }
    }

    const where = await this.authZ.withCustomerScope<Activity<TActivity>>(
      ctx,
      userId,
      {
        description: filter.search
          ? { $ilike: `%${filter.search}%` }
          : undefined,
        type: filter.type ? { $in: filter.type } : undefined,
        site: filter.siteId,
        job: filter.jobId,
        user: filter.userId,
        createdAt: dateFilter(filter.dateFrom, filter.dateTo),
      },
      (customerIds) => ({ customer: { $in: customerIds } }),
    );

    return this.connection
      .getRepository(ctx, Activity<TActivity>)
      .findAndCount(where, {
        populate: ['user', 'customer'],
        orderBy: { createdAt: 'DESC' },
        limit: filter.take,
        offset: (filter.take || 0) * (filter.page || 0),
      });
  }
}
