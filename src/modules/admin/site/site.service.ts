import { assign } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';
import {
  CreateSiteRequestDto,
  ListSiteQueryDto,
  UpdateSiteRequestDto,
} from './site.dto';
import { Location, Site, User } from '@/entities';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { Customer } from '@/entities/customer.entity';
import { RequestContext } from '@/common/requestContext';
import { ConnectionService } from '@/connection.service';
import { SiteCleaner } from '@/entities/siteCleaner.entity';
import { addDelete } from '@/common/utils/addDelete';

@Injectable()
export class AdminSiteService {
  constructor(private readonly connection: ConnectionService) {}

  async create(
    ctx: RequestContext,
    userId: string,
    data: CreateSiteRequestDto,
  ) {
    const em = this.connection.db(ctx);
    const customer = await em.findOne(Customer, {
      id: data.customerId,
    });

    if (!customer) {
      throw new EntityNotFoundException('Client');
    }

    const site = em.create(Site, {
      customer: customer,
      createdBy: em.getReference(User, userId),
      title: data.title,
      location: em.create(Location, data.location),
      description: data.description,
    });

    await em.flush();
    return site;
  }

  async findOne(ctx: RequestContext, id: string) {
    const em = this.connection.db(ctx);

    const site = await em.findOne(
      Site,
      {
        id,
      },
      {
        populate: ['location', 'customer', 'createdBy'],
      },
    );
    if (!site) {
      throw new EntityNotFoundException('Site');
    }

    return site;
  }

  async findMany(ctx: RequestContext, filters: ListSiteQueryDto) {
    const em = this.connection.db(ctx);
    return em.findAndCount(
      Site,
      {
        title: filters.search ? { $ilike: `%${filters.search}%` } : undefined,
        customer: { id: filters.customerId },
      },
      {
        populate: ['location', 'customer', 'createdBy'],
        limit: filters.take,
        offset: (filters.page || 0) * (filters.take || 0),
      },
    );
  }

  async update(ctx: RequestContext, id: string, data: UpdateSiteRequestDto) {
    const em = this.connection.db(ctx);
    const site = await em.findOne(
      Site,
      { id },
      { populate: ['location', 'siteCleaners'] },
    );

    if (!site) {
      throw new EntityNotFoundException('Site');
    }

    const { location, cleanerIds, ...patch } = data;

    assign(
      site,
      {
        ...patch,
        location: {
          ...site.location,
          ...location,
        },
      },
      { ignoreUndefined: true },
    );

    if (cleanerIds && cleanerIds.length > 0) {
      const { idsToAdd, idsToDelete } = addDelete(
        site.siteCleaners.map((a) => a.id),
        cleanerIds,
      );

      await em.nativeDelete(SiteCleaner, { site: { $in: idsToDelete } });

      site.siteCleaners.remove((a) => idsToDelete.includes(a.id));

      for (const id of idsToAdd) {
        const cleanerRef = em.getReference(User, id);
        const siteCleaner = em.create(SiteCleaner, {
          site: site,
          cleaner: cleanerRef,
        });
        site.siteCleaners.add(siteCleaner);
      }

      await em.flush();
      return site;
    }
  }

  async delete(ctx: RequestContext, id: string) {
    const em = this.connection.db(ctx);
    const site = await em.findOne(Site, { id });
    if (!site) {
      throw new EntityNotFoundException('Site');
    }
    await em.remove(site).flush();

    return true;
  }
}
