import { RequestContext } from '@/common/requestContext';
import { ConnectionService } from '@/connection.service';
import { IncidentReport } from '@/entities/incident.entity';
import { Injectable } from '@nestjs/common';
import {
  AdminListIncidentQueryDto,
  AdminUpdateIncidentRequestDto,
} from './incident.dto';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { dateFilter } from '@/common/utils/dateFilter';
import { EntityPatcherService } from '@/common/entityPatcher.service';

@Injectable()
export class AdminIncidentService {
  constructor(
    private connection: ConnectionService,
    private entityPatcher: EntityPatcherService,
  ) {}

  async findMany(ctx: RequestContext, filter: AdminListIncidentQueryDto) {
    return this.connection.getRepository(ctx, IncidentReport).findAndCount(
      {
        title: filter.search ? { $like: `%${filter.search}%` } : undefined,
        createdAt: dateFilter(filter.dateFrom, filter.dateTo),
      },
      {
        populate: ['reportedBy', 'site'],
        offset: (filter.take || 0) * (filter.page || 0),
        limit: filter.take,
      },
    );
  }

  async findOne(ctx: RequestContext, id: string) {
    const incident = await this.connection
      .getRepository(ctx, IncidentReport)
      .findOne(
        { id },
        {
          populate: ['reportedBy', 'site'],
        },
      );

    if (!incident) {
      throw new EntityNotFoundException('Incident');
    }

    return incident;
  }

  async update(
    ctx: RequestContext,
    id: string,
    data: AdminUpdateIncidentRequestDto,
  ) {
    const em = this.connection.db(ctx);
    const incident = await em.getRepository(IncidentReport).findOne({ id });

    if (!incident) {
      throw new EntityNotFoundException('Incident');
    }

    this.entityPatcher.patch(incident, data);

    await em.persistAndFlush(incident);

    return incident;
  }

  async delete(ctx: RequestContext, id: string) {
    const incident = await this.connection
      .getRepository(ctx, IncidentReport)
      .findOne({ id });

    if (!incident) {
      throw new EntityNotFoundException('Incident');
    }

    await this.connection.db(ctx).removeAndFlush(incident);
  }
}
