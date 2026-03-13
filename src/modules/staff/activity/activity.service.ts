import { dateFilter } from '@/common/utils/dateFilter';
import { ConnectionService } from '@/connection.service';
import { Activity } from '@/entities/activity.entity';
import { TActivity } from '@/entities/types';
import { Injectable } from '@nestjs/common';
import { ListActivityQueryDto } from './activity.dto';
import { UserRequestContext } from '@/common/decorators/ctx.decorator';

@Injectable()
export class StaffActivityService {
  constructor(private connection: ConnectionService) {}

  async findMany(ctx: UserRequestContext, filter: ListActivityQueryDto) {
    return this.connection.getRepository(ctx, Activity<TActivity>).findAndCount(
      {
        description: filter.search
          ? { $ilike: `%${filter.search}%` }
          : undefined,
        type: filter.type ? { $in: filter.type } : undefined,
        customer: filter.customerId,
        site: filter.siteId,
        job: filter.jobId,
        user: ctx.data.userId,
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
