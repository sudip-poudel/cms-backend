import { Loaded, Transactional, wrap } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';
import {
  CreateCustomerRequestDto,
  ListCustomerManagersQueryDto,
  ListCustomersQueryDto,
  UpdateCustomerRequestDto,
} from '../dto/customer.dto';
import { Customer, User } from '@/entities';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { ConnectionService } from '@/connection.service';
import { RequestContext } from '@/common/requestContext';
import { dateFilter } from '@/common/utils/dateFilter';
import { unique } from '@/common/utils/unique';
import { Manager } from '@/entities/manager.entity';
import { UserRequestContext } from '@/common/decorators/ctx.decorator';
import { UserRole } from '@/entities/types';
import { EventService } from '@/modules/event/event.service';
import { EntityPatcherService } from '@/common/entityPatcher.service';
import {
  CustomerCreatedEvent,
  CustomerUpdatedEvent,
  CustomerDeletedEvent,
} from '@/modules/event/payloads';
import { AuthorizationService } from '../../authorization/auhorization.service';

@Injectable()
export class AdminCustomerService {
  constructor(
    private readonly connection: ConnectionService,
    private readonly eventService: EventService,
    private readonly authZ: AuthorizationService,
    private readonly entityPatcher: EntityPatcherService,
  ) {}

  async findMany(
    ctx: UserRequestContext,
    userId: string,
    query: ListCustomersQueryDto,
  ) {
    const where = await this.authZ.withCustomerScope<Customer>(
      ctx,
      userId,
      {
        name: query.search ? { $ilike: `%${query.search}%` } : undefined,
        createdAt: dateFilter(query.dateFrom, query.dateTo),
      },
      (customerIds) => ({ id: { $in: customerIds } }),
    );

    return this.connection.getRepository(ctx, Customer).findAndCount(where, {
      populate: ['sites', 'createdBy'],
      limit: query.take,
      offset: (query.take || 0) * (query.page || 0),
    });
  }

  async findManyByManager(
    ctx: RequestContext,
    managerId: string,
    query: ListCustomersQueryDto,
  ) {
    return this.connection.getRepository(ctx, Customer).findAndCount(
      {
        name: query.search ? { $ilike: `%${query.search}%` } : undefined,
        managers: { $some: { id: managerId } },
        createdAt: dateFilter(query.dateFrom, query.dateTo),
      },
      {
        populate: ['sites', 'createdBy'],
        limit: query.take,
        offset: (query.take || 0) * (query.page || 0),
      },
    );
  }

  async findOne(ctx: RequestContext, userId: string, id: string) {
    const customerScope = await this.authZ.getCustomerScope(ctx, userId);

    if (!customerScope.all && !customerScope.customerIds.includes(id)) {
      throw new EntityNotFoundException('Customer');
    }

    const customer = await this.connection.getRepository(ctx, Customer).findOne(
      {
        id,
      },
      { populate: ['sites', 'sites.location', 'createdBy'] },
    );

    if (!customer) {
      throw new EntityNotFoundException('Customer');
    }
    return customer;
  }

  async findManagers(
    ctx: RequestContext,
    userId: string,
    customerId: string,
    query: ListCustomerManagersQueryDto,
  ) {
    const customerScope = await this.authZ.getCustomerScope(ctx, userId);

    if (!customerScope.all && !customerScope.customerIds.includes(customerId)) {
      throw new EntityNotFoundException('Customer');
    }

    const managers = await this.connection.db(ctx).findAndCount(
      Manager,
      {
        customers: {
          $some: {
            id: customerId,
          },
        },
        user: {
          fullName: query.search ? { $ilike: `%${query.search}%` } : undefined,
        },
      },
      {
        populate: ['user'],
        limit: query.take,
        offset: (query.take || 0) * (query.page || 0),
      },
    );

    return managers;
  }

  async create(
    ctx: RequestContext,
    userId: string,
    data: CreateCustomerRequestDto,
  ) {
    const customer = this.connection.getRepository(ctx, Customer).create({
      name: data.name,
      email: data.email,
      createdBy: this.connection.db(ctx).getReference(User, userId),
    });

    await this.connection.db(ctx).persistAndFlush(customer);

    await this.eventService.emit(
      'customerCreated',
      new CustomerCreatedEvent({
        userId,
        customerId: customer.id,
      }),
    );

    return customer;
  }

  @Transactional()
  async remove(ctx: UserRequestContext, id: string) {
    const customer = await this.connection.db(ctx).findOne(Customer, { id });
    if (!customer) {
      throw new EntityNotFoundException('Customer');
    }
    await this.connection.db(ctx).removeAndFlush(customer);

    await this.eventService.emit(
      'customerDeleted',
      new CustomerDeletedEvent({
        userId: ctx.data.userId,
        customerName: customer.name,
      }),
    );

    return true;
  }

  @Transactional()
  async update(
    ctx: RequestContext,
    id: string,
    data: UpdateCustomerRequestDto,
  ) {
    const customer = await this.connection.db(ctx).findOne(Customer, { id });
    if (!customer) {
      throw new EntityNotFoundException('Customer');
    }

    const uniqueManagerIds = unique(data.managerIds);

    const managers = await this.connection.db(ctx).find(Manager, {
      id: { $in: uniqueManagerIds },
    });

    if (managers.length !== uniqueManagerIds.length) {
      throw new EntityNotFoundException('Manager');
    }

    const { managerIds, ...patch } = data;

    const diff = this.entityPatcher.patchAndGenerateDiff(customer, patch);

    wrap(customer).assign(
      {
        id: customer.id,
        managers,
      },
      {
        ignoreUndefined: true,
      },
    );

    await this.connection.db(ctx).persistAndFlush(customer);

    await this.eventService.emit(
      'customerUpdated',
      new CustomerUpdatedEvent({
        userId: ctx.data.userId,
        customerId: customer.id,
        diff,
      }),
    );

    return customer;
  }
}
