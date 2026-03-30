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
import { EventService } from '@/modules/event/event.service';
import { IncidentUpdatedEvent } from '@/modules/event/payloads/incidentUpdated.event';
import { IncidentDeletedEvent } from '@/modules/event/payloads/incidentDeleted.event';
import { UserRequestContext } from '@/common/decorators/ctx.decorator';
import { UserRole } from '@/entities/types';
import { SiteManager } from '@/entities';

@Injectable()
export class AdminIncidentService {
  constructor(
    private connection: ConnectionService,
    private entityPatcher: EntityPatcherService,
    private eventService: EventService,
  ) {}

  async findMany(ctx: UserRequestContext, filter: AdminListIncidentQueryDto) {
    let assignedSiteIds: string[] = [];

    if (ctx.data.type === UserRole.MANAGER) {
      assignedSiteIds = await this.connection
        .getRepository(ctx, SiteManager)
        .find({
          manager: {
            user: ctx.data.userId,
          },
        })
        .then((siteManagers) => siteManagers.map((sm) => sm.site.id));
    }

    return this.connection.getRepository(ctx, IncidentReport).findAndCount(
      {
        title: filter.search ? { $like: `%${filter.search}%` } : undefined,
        ...(assignedSiteIds.length > 0 && { site: { $in: assignedSiteIds } }),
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

    const diff = this.entityPatcher.patchAndGenerateDiff(incident, data);

    await em.persistAndFlush(incident);

    if (diff.length > 0) {
      await this.eventService.emit(
        'incidentUpdated',
        new IncidentUpdatedEvent({
          userId: ctx.data.userId,
          incidentId: incident.id,
          diff,
        }),
      );
    }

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

    await this.eventService.emit(
      'incidentDeleted',
      new IncidentDeletedEvent({
        userId: ctx.data.userId,
        incidentTitle: incident.title,
      }),
    );
  }
}
