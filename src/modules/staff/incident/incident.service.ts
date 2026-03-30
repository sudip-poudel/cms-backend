import { RequestContext } from '@/common/requestContext';
import { ConnectionService } from '@/connection.service';
import { IncidentReport } from '@/entities/incident.entity';
import { Injectable } from '@nestjs/common';
import {
  StaffCreateIncidentReportRequestDTO,
  ListIncidentQueryDto,
} from './incident.dto';
import { EntityNotFoundException } from '@/common/error/common.errors';
import {
  Asset,
  AssetFor,
  AssetType,
  Site,
  SiteCleaner,
  User,
} from '@/entities';
import { AssetService } from '@/modules/asset/asset.service';
import { EventService } from '@/modules/event/event.service';
import { IncidentCreatedEvent } from '@/modules/event/payloads/incidentCreated.event';

@Injectable()
export class StaffIncidentService {
  constructor(
    private connection: ConnectionService,
    private assetService: AssetService,
    private eventService: EventService,
  ) {}

  async findMany(
    ctx: RequestContext,
    userId: string,
    filter: ListIncidentQueryDto,
  ) {
    const em = this.connection.db(ctx);

    const staffSites = await em.getRepository(SiteCleaner).find({
      cleaner: { user: em.getReference(User, userId) },
    });

    const siteIds = staffSites.map((ss) => ss.site.id);

    return this.connection.getRepository(ctx, IncidentReport).findAndCount(
      {
        title: filter.search ? { $like: `%${filter.search}%` } : undefined,
        site: { $in: siteIds },
      },
      {
        offset: (filter.take || 0) * (filter.page || 0),
        limit: filter.take,
        populate: ['reportedBy', 'site'],
      },
    );
  }

  async findOne(ctx: RequestContext, id: string, userId: string) {
    const em = this.connection.db(ctx);

    const siteIds = await em
      .getRepository(SiteCleaner)
      .find({ cleaner: em.getReference(User, userId) })
      .then((sites) => sites.map((s) => s.site.id));

    const incident = await this.connection
      .getRepository(ctx, IncidentReport)
      .findOne(
        { id, site: { $in: siteIds } },
        { populate: ['reportedBy', 'site'] },
      );

    if (!incident) {
      throw new EntityNotFoundException('Incident');
    }

    return incident;
  }

  async create(
    ctx: RequestContext,
    staffId: string,
    data: StaffCreateIncidentReportRequestDTO,
  ) {
    const em = this.connection.db(ctx);

    let assets: Asset[] = [];

    if (data.attachments && data.attachments.length > 0) {
      assets = await this.assetService.createMany({
        files: data.attachments,
        assetFor: AssetFor.INCIDENT_REPORT,
        assetType: AssetType.IMAGE,
      });
    }

    const incident = em.getRepository(IncidentReport).create({
      title: data.title,
      description: data.description,
      priority: data.priority,
      type: data.type,
      reportedBy: staffId,
      site: em.getReference(Site, data.siteId),
      assets,
    });

    await em.flush();

    await this.eventService.emit(
      'incidentCreated',
      new IncidentCreatedEvent({
        userId: staffId,
        incidentId: incident.id,
      }),
    );

    return incident;
  }
}
