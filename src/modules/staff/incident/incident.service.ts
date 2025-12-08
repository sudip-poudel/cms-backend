import { RequestContext } from '@/common/requestContext';
import { ConnectionService } from '@/connection.service';
import { IncidentReport } from '@/entities/incident.entity';
import { Injectable } from '@nestjs/common';
import {
  CreateIncidentReportRequestDTO,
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

@Injectable()
export class StaffIncidentService {
  constructor(
    private connection: ConnectionService,
    private assetService: AssetService,
  ) {}

  async findMany(
    ctx: RequestContext,
    staffId: string,
    filter: ListIncidentQueryDto,
  ) {
    const em = this.connection.db(ctx);

    const staffSites = await em.getRepository(SiteCleaner).find({
      cleaner: em.getReference(User, staffId),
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
      },
    );
  }

  async findOne(ctx: RequestContext, id: string) {
    const incident = await this.connection
      .getRepository(ctx, IncidentReport)
      .findOne({ id });

    if (!incident) {
      throw new EntityNotFoundException('Incident');
    }

    return incident;
  }

  async create(
    ctx: RequestContext,
    staffId: string,
    data: CreateIncidentReportRequestDTO,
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
      reportedBy: staffId,
      site: em.getReference(Site, data.siteId),
      assets,
    });

    await em.flush();

    return incident;
  }
}
