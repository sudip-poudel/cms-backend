import { ConnectionService } from '@/connection.service';
import { IncidentReport } from '@/entities/incident.entity';
import { Injectable } from '@nestjs/common';
import {
  AdminListIncidentQueryDto,
  AdminUpdateIncidentRequestDto,
} from './incident.dto';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { dateFilter } from '@/common/utils/dateFilter';
import {
  EntityDiff,
  EntityPatcherService,
} from '@/common/entityPatcher.service';
import { EventService } from '@/modules/event/event.service';
import { IncidentUpdatedEvent } from '@/modules/event/payloads/incidentUpdated.event';
import { IncidentDeletedEvent } from '@/modules/event/payloads/incidentDeleted.event';
import { UserRequestContext } from '@/common/decorators/ctx.decorator';
import { AuthorizationService } from '../authorization/auhorization.service';
import { RequestContext } from '@/common/requestContext';

@Injectable()
export class AdminIncidentService {
  constructor(
    private connection: ConnectionService,
    private entityPatcher: EntityPatcherService,
    private authorizationService: AuthorizationService,
    private eventService: EventService,
  ) {}

  async findMany(
    ctx: RequestContext,
    userId: string,
    filter: AdminListIncidentQueryDto,
  ) {
    const where = await this.authorizationService.withSiteScope<IncidentReport>(
      ctx,
      userId,
      {
        title: filter.search ? { $like: `%${filter.search}%` } : undefined,
        createdAt: dateFilter(filter.dateFrom, filter.dateTo),
      },
      (siteIds) => ({ site: { $in: siteIds } }),
    );

    return this.connection
      .getRepository(ctx, IncidentReport)
      .findAndCount(where, {
        populate: ['reportedBy', 'site'],
        offset: (filter.take || 0) * (filter.page || 0),
        limit: filter.take,
      });
  }

  async findOne(ctx: RequestContext, userId: string, id: string) {
    const incident = await this.connection
      .getRepository(ctx, IncidentReport)
      .findOne(
        { id },
        {
          populate: ['reportedBy', 'site'],
        },
      );

    const canAccessSite = incident
      ? this.authorizationService.canAccessSite(ctx, {
          userId,
          siteId: incident.site.id,
        })
      : false;

    if (!incident || !canAccessSite) {
      throw new EntityNotFoundException('Incident');
    }

    return incident;
  }

  async update(
    ctx: RequestContext,
    userId: string,
    id: string,
    data: AdminUpdateIncidentRequestDto,
  ) {
    const em = this.connection.db(ctx);

    const incident = await em.getRepository(IncidentReport).findOne(
      { id },
      {
        populate: ['reportedBy'],
      },
    );

    const canAccessSite = incident
      ? await this.authorizationService.canAccessSite(ctx, {
          userId,
          siteId: incident.site.id,
        })
      : false;

    if (!incident || !canAccessSite) {
      throw new EntityNotFoundException('Incident');
    }

    const diff = this.entityPatcher.patchAndGenerateDiff(incident, data);

    await em.persistAndFlush(incident);

    await this.eventService.emit(
      'incidentUpdated',
      new IncidentUpdatedEvent({
        userId: ctx.data.userId,
        incidentId: incident.id,
        diff: diff as EntityDiff<IncidentReport>[],
      }),
    );

    return incident;
  }

  async delete(ctx: UserRequestContext, id: string) {
    const incident = await this.connection
      .getRepository(ctx, IncidentReport)
      .findOne({ id });

    const canAccessSite = incident
      ? await this.authorizationService.canAccessSite(ctx, {
          userId: ctx.data.userId,
          siteId: incident.site.id,
        })
      : false;

    if (!canAccessSite || !incident) {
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
