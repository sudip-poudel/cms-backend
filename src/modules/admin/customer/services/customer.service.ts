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
import { CustomerCreatedEvent } from '@/modules/event/payloads/customerCreated.event';
import { CustomerUpdatedEvent } from '@/modules/event/payloads/customerUpdated.event';
import { CustomerDeletedEvent } from '@/modules/event/payloads/customerDeleted.event';

@Injectable()
export class AdminCustomerService {
  constructor(
    private readonly connection: ConnectionService,
    private readonly eventService: EventService,
    private readonly entityPatcher: EntityPatcherService,
  ) {}

  async findMany(ctx: UserRequestContext, query: ListCustomersQueryDto) {
    return this.connection.getRepository(ctx, Customer).findAndCount(
      {
        name: query.search ? { $ilike: `%${query.search}%` } : undefined,
        managers:
          ctx.data.type === UserRole.MANAGER
            ? { $some: { id: ctx.data.managerId } }
            : undefined,
        createdAt: dateFilter(query.dateFrom, query.dateTo),
      },
      {
        populate: ['sites', 'createdBy'],
        limit: query.take,
        offset: (query.take || 0) * (query.page || 0),
      },
    );
  }

  async findManyByManager(
    ctx: UserRequestContext,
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

  async findOne(ctx: UserRequestContext, id: string) {
    const user = ctx.data;

    const customer = await this.connection.getRepository(ctx, Customer).findOne(
      {
        id,
        managers:
          user.type === UserRole.MANAGER
            ? { $some: { id: user.managerId } }
            : undefined,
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
    customerId: string,
    query: ListCustomerManagersQueryDto,
  ) {
    const data = ctx.data;

    if (data.type === UserRole.MANAGER) {
      const isAssigned = await this.connection.db(ctx).count(Manager, {
        id: data.managerId,
        customers: {
          $some: { id: customerId },
        },
      });

      if (!isAssigned) {
        return [[] as Loaded<Manager, 'user', '*', never>[], 0] as const;
      }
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

    const diff = this.entityPatcher.patchAndGenerateDiff(customer, {
      name: data.name,
      email: data.email,
    });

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

    if (diff.length > 0) {
      await this.eventService.emit(
        'customerUpdated',
        new CustomerUpdatedEvent({
          userId: ctx.data.userId,
          customerId: customer.id,
          diff,
        }),
      );
    }

    return customer;
  }
}
