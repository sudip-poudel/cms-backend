import { assign } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';
import {
  CreateSiteRequestDto,
  ListSiteCleanersQueryDto,
  ListSiteQueryDto,
  UpdateSiteRequestDto,
} from './site.dto';
import { Site, SiteManager, User } from '@/entities';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { Customer } from '@/entities/customer.entity';
import { RequestContext } from '@/common/requestContext';
import { ConnectionService } from '@/connection.service';
import { SiteCleaner } from '@/entities/siteCleaner.entity';
import { addDelete } from '@/common/utils/addDelete';
import { CustomerUser } from '@/entities/customerUser.entity';
import { dateFilter } from '@/common/utils/dateFilter';
import { Cleaner } from '@/entities/cleaner.entity';
import { unique } from '@/common/utils/unique';
import { SiteCustomerUser } from '@/entities/siteCustomerUser.entity';
import { UserRole } from '@/entities/types';
import { Manager } from '@/entities/manager.entity';
import { UserRequestContext } from '@/common/decorators/ctx.decorator';
import { EventService } from '@/modules/event/event.service';
import {
  EntityDiff,
  EntityPatcherService,
} from '@/common/entityPatcher.service';
import { SiteCreatedEvent } from '@/modules/event/payloads/siteCreated.event';
import { SiteUpdatedEvent } from '@/modules/event/payloads/siteUpdated.event';
import { SiteDeletedEvent } from '@/modules/event/payloads/siteDeleted.event';

@Injectable()
export class AdminSiteService {
  constructor(
    private readonly connection: ConnectionService,
    private readonly eventService: EventService,
    private readonly entityPatcher: EntityPatcherService,
  ) {}

  async create(
    ctx: RequestContext,
    userId: string,
    data: CreateSiteRequestDto,
  ) {
    const em = this.connection.db(ctx);
    const client = await em.findOne(Customer, {
      id: data.clientId,
    });

    if (!client) {
      throw new EntityNotFoundException('Client');
    }

    const site = em.create(Site, {
      customer: client,
      createdBy: em.getReference(User, userId),
      title: data.title,
      location: {
        address: data.location.address,
        longitude: data.location.longitude,
        latitude: data.location.latitude,
        postcode: data.location.postcode,
        placeId: data.location.placeId,
        tolerableRadius: data.location.tolerableRadius,
      },
      description: data.description,
    });

    await em.flush();

    await this.eventService.emit(
      'siteCreated',
      new SiteCreatedEvent({
        userId,
        siteId: site.id,
      }),
    );

    return site;
  }

  async findOne(ctx: UserRequestContext, id: string) {
    const em = this.connection.db(ctx);

    const data = ctx.data;

    const site = await em.findOne(
      Site,
      {
        id,
        ...(data.type === UserRole.MANAGER
          ? {
              customer: {
                managers: { $some: { id: data.managerId } },
              },
            }
          : {}),
      },
      {
        populate: [
          'location',
          'customer',
          'createdBy',
          'siteCleaners.cleaner.user',
          'siteManagers.manager.user',
        ],
      },
    );
    if (!site) {
      throw new EntityNotFoundException('Site');
    }

    return site;
  }

  async findMany(ctx: UserRequestContext, filters: ListSiteQueryDto) {
    const em = this.connection.db(ctx);

    const data = ctx.data;

    if (data.type === UserRole.MANAGER) {
      if (filters.clientId) {
        const assignedCustomer = await this.connection
          .db(ctx)
          .getRepository(Customer)
          .find({
            managers: { $some: { id: data.managerId } },
          });
        filters.clientId = assignedCustomer
          .map((c) => c.id)
          .includes(filters.clientId)
          ? filters.clientId
          : undefined;
      }
    }

    return em.findAndCount(
      Site,
      {
        title: filters.search ? { $ilike: `%${filters.search}%` } : undefined,
        customer: {
          id: filters.clientId,
          ...(data.type === UserRole.MANAGER
            ? { managers: { $some: { id: data.managerId } } }
            : undefined),
        },
        createdAt: dateFilter(filters.dateFrom, filters.dateTo),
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
      {
        populate: [
          'location',
          'siteCleaners',
          'siteManagers',
          'siteCustomerUsers',
        ],
      },
    );

    if (!site) {
      throw new EntityNotFoundException('Site');
    }

    const { location, cleanerIds, managerIds, customerUserIds, ...patch } =
      data;

    const diff = this.entityPatcher.patchAndGenerateDiff(
      site,
      patch,
    ) as EntityDiff<Site>[];

    assign(
      site,
      {
        id: site.id,
        location: {
          ...site.location,
          ...location,
        },
      },
      { ignoreUndefined: true },
    );

    if (cleanerIds) {
      const uniqueCleanerIds = unique(cleanerIds);

      const cleanersExists = await em.count(Cleaner, {
        id: { $in: uniqueCleanerIds },
      });

      if (cleanersExists !== uniqueCleanerIds.length) {
        throw new EntityNotFoundException('Cleaner');
      }

      const { idsToAdd, idsToDelete } = addDelete(
        site.siteCleaners.map((a) => a.cleaner.id),
        cleanerIds,
      );

      await em.nativeDelete(SiteCleaner, {
        cleaner: { $in: idsToDelete.length ? idsToDelete : [] },
      });

      site.siteCleaners.remove((a) => idsToDelete.includes(a.id));

      for (const id of idsToAdd) {
        const cleanerRef = em.getReference(Cleaner, id);
        const siteCleaner = em.create(SiteCleaner, {
          site: site,
          cleaner: cleanerRef,
        });
        site.siteCleaners.add(siteCleaner);
      }

      await em.flush();
      return site;
    }

    if (customerUserIds) {
      const uniqueCustomerUserIds = unique(customerUserIds);

      const customerUsersExists = await em.count(CustomerUser, {
        id: { $in: uniqueCustomerUserIds },
      });

      if (customerUsersExists !== uniqueCustomerUserIds.length) {
        throw new EntityNotFoundException('Customer User');
      }

      const { idsToAdd, idsToDelete } = addDelete(
        site.siteCustomerUsers.getItems().map((a) => a.customerUser.id),
        customerUserIds,
      );

      await em.nativeDelete(SiteCustomerUser, {
        customerUser: { $in: idsToDelete },
      });

      site.siteCustomerUsers.remove((a) => idsToDelete.includes(a.id));

      for (const id of idsToAdd) {
        const customerUserRef = em.getReference(CustomerUser, id);
        const siteCustomerUser = em.create(SiteCustomerUser, {
          site: site,
          customerUser: customerUserRef,
        });
        site.siteCustomerUsers.add(siteCustomerUser);
      }
    }

    if (managerIds) {
      const uniqueManagerIds = unique(managerIds);

      const managersExists = await em.count(Manager, {
        id: { $in: uniqueManagerIds },
      });

      if (managersExists !== uniqueManagerIds.length) {
        throw new EntityNotFoundException('Manager');
      }

      const { idsToAdd, idsToDelete } = addDelete(
        site.siteManagers.getItems().map((a) => a.manager.id),
        managerIds,
      );

      await em.nativeDelete(SiteManager, { manager: { $in: idsToDelete } });

      site.siteManagers.remove((a) => idsToDelete.includes(a.id));

      for (const id of idsToAdd) {
        const managerRef = em.getReference(CustomerUser, id);
        const siteManager = em.create(SiteManager, {
          site: site,
          manager: managerRef,
        });
        site.siteManagers.add(siteManager);
      }
    }

    await em.flush();

    if (diff.length > 0) {
      await this.eventService.emit(
        'siteUpdated',
        new SiteUpdatedEvent({
          userId: ctx.data.userId,
          siteId: site.id,
          diff,
        }),
      );
    }

    return site;
  }

  async delete(ctx: RequestContext, id: string) {
    const em = this.connection.db(ctx);
    const site = await em.findOne(Site, { id });
    if (!site) {
      throw new EntityNotFoundException('Site');
    }
    await em.remove(site).flush();

    await this.eventService.emit(
      'siteDeleted',
      new SiteDeletedEvent({
        userId: ctx.data.userId,
        siteTitle: site.title,
      }),
    );

    return true;
  }

  async siteCleaners(
    ctx: RequestContext,
    siteId: string,
    query: ListSiteCleanersQueryDto,
  ) {
    const em = this.connection.db(ctx);
    return em.findAndCount(
      SiteCleaner,
      { site: siteId },
      {
        populate: ['cleaner.user'],
        limit: query.take,
        offset: (query.page || 0) * (query.take || 0),
      },
    );
  }
}
