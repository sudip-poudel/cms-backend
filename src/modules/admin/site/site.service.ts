import { assign } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';
import {
  CreateSiteRequestDto,
  GenerateQrTokenRequestDto,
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
import { Manager } from '@/entities/manager.entity';
import { EventService } from '@/modules/event/event.service';
import {
  EntityDiff,
  EntityPatcherService,
} from '@/common/entityPatcher.service';
import {
  SiteCreatedEvent,
  SiteUpdatedEvent,
  SiteDeletedEvent,
} from '@/modules/event/payloads';
import { AuthorizationService } from '../authorization/auhorization.service';
import { ConfigService } from '@nestjs/config';
import { sign } from 'jsonwebtoken';
import { AppConfig } from '@/configuration/config';
import { QrCodePayload } from '@/types/common';

@Injectable()
export class AdminSiteService {
  constructor(
    private readonly connection: ConnectionService,
    private readonly eventService: EventService,
    private readonly configService: ConfigService<AppConfig, true>,
    private readonly authZ: AuthorizationService,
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

    const canAccessCustomer = await this.authZ.canAccessCustomer(ctx, {
      userId,
      customerId: data.clientId,
    });

    if (!client || !canAccessCustomer) {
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

  async findOne(ctx: RequestContext, userId: string, id: string) {
    const em = this.connection.db(ctx);

    const canAccessSite = await this.authZ.canAccessSite(ctx, {
      userId,
      siteId: id,
    });

    const site = await em.findOne(
      Site,
      {
        id,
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
    if (!site || !canAccessSite) {
      throw new EntityNotFoundException('Site');
    }

    return site;
  }

  async findMany(
    ctx: RequestContext,
    userId: string,
    filters: ListSiteQueryDto,
  ) {
    const em = this.connection.db(ctx);

    if (filters.clientId) {
      const customerScope = await this.authZ.getCustomerScope(ctx, userId);
      if (
        !customerScope.all &&
        !customerScope.customerIds.includes(filters.clientId)
      ) {
        filters.clientId = undefined;
      }
    }

    const where = await this.authZ.withSiteScope<Site>(
      ctx,
      userId,
      {
        title: filters.search ? { $ilike: `%${filters.search}%` } : undefined,
        createdAt: dateFilter(filters.dateFrom, filters.dateTo),
        customer: filters.clientId,
      },
      (siteIds) => ({
        id: { $in: siteIds },
      }),
    );

    return em.findAndCount(Site, where, {
      populate: ['location', 'customer', 'createdBy'],
      limit: filters.take,
      offset: (filters.page || 0) * (filters.take || 0),
    });
  }

  async update(
    ctx: RequestContext,
    userId: string,
    id: string,
    data: UpdateSiteRequestDto,
  ) {
    const em = this.connection.db(ctx);

    const canAccessSite = await this.authZ.canAccessSite(ctx, {
      userId,
      siteId: id,
    });

    const site = canAccessSite
      ? await em.findOne(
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
        )
      : null;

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
    userId: string,
    siteId: string,
    query: ListSiteCleanersQueryDto,
  ) {
    const em = this.connection.db(ctx);

    const canAccessSite = await this.authZ.canAccessSite(ctx, {
      userId,
      siteId,
    });

    if (!canAccessSite) {
      throw new EntityNotFoundException('Site');
    }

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

  async generateQrToken(ctx: RequestContext, data: GenerateQrTokenRequestDto) {
    const em = this.connection.db(ctx);

    const secret = this.configService.get('jwtSecret', { infer: true });

    if (data.entityType === 'customer') {
      const customerExist = await em.getRepository(Customer).findOne({
        id: data.entityId,
      });
      if (!customerExist) {
        throw new EntityNotFoundException('Customer');
      }
    }

    if (data.entityType === 'site') {
      const siteExist = await em.getRepository(Site).findOne({
        id: data.entityId,
      });
      if (!siteExist) {
        throw new EntityNotFoundException('Site');
      }
    }

    const payload: QrCodePayload = {
      entityId: data.entityId,
      entityType: data.entityType,
    };

    const token = sign(payload, secret);

    return token;
  }
}
