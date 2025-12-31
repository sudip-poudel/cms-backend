import { Transactional, wrap } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';
import {
  CreateCustomerRequestDto,
  ListCustomersQueryDto,
  UpdateCustomerRequestDto,
} from '../dto/customer.dto';
import { Customer, User } from '@/entities';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { ConnectionService } from '@/connection.service';
import { RequestContext } from '@/common/requestContext';
import { dateFilter } from '@/common/utils/dateFilter';

@Injectable()
export class AdminCustomerService {
  constructor(private readonly connection: ConnectionService) {}

  findMany(ctx: RequestContext, query: ListCustomersQueryDto) {
    return this.connection.getRepository(ctx, Customer).findAndCount(
      {
        name: query.search ? { $ilike: `%${query.search}%` } : undefined,
        createdAt: dateFilter(query.dateFrom, query.dateTo),
      },
      {
        populate: ['sites', 'createdBy'],
        limit: query.take,
        offset: (query.take || 0) * (query.page || 0),
      },
    );
  }

  async findOne(ctx: RequestContext, id: string) {
    const customer = await this.connection
      .getRepository(ctx, Customer)
      .findOne({ id }, { populate: ['sites', 'sites.location', 'createdBy'] });

    if (!customer) {
      throw new EntityNotFoundException('Customer');
    }
    return customer;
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

    return customer;
  }

  @Transactional()
  async remove(ctx: RequestContext, id: string) {
    const customer = await this.connection.db(ctx).findOne(Customer, { id });
    if (!customer) {
      return false;
    }
    await this.connection.db(ctx).removeAndFlush(customer);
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

    wrap(customer).assign(
      {
        id: customer.id,
        name: data.name,
        email: data.email,
      },
      {
        ignoreUndefined: true,
      },
    );

    await this.connection.db(ctx).persistAndFlush(customer);
    return customer;
  }
}
