import { EntityManager, Transactional, wrap } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';
import {
  CreateCustomerRequestDto,
  ListCustomersQueryDto,
  UpdateCustomerRequestDto,
} from './customer.dto';
import { Customer, User } from '@/entities';
import { EntityNotFoundException } from '@/common/error/common.errors';

@Injectable()
export class CustomerService {
  constructor(private readonly em: EntityManager) {}

  findMany(query: ListCustomersQueryDto) {
    return this.em.findAndCount(
      Customer,
      {
        name: query.search ? { $ilike: `%${query.search}%` } : undefined,
      },
      {
        populate: ['sites', 'createdBy'],
        limit: query.take,
        offset: (query.take || 0) * (query.page || 0),
      },
    );
  }

  async findOne(id: string) {
    const customer = await this.em.findOne(
      Customer,
      { id },
      { populate: ['sites', 'sites.location', 'createdBy'] },
    );

    if (!customer) {
      throw new EntityNotFoundException('Customer');
    }
    return customer;
  }

  @Transactional()
  async create(userId: string, data: CreateCustomerRequestDto) {
    const customer = this.em.create(Customer, {
      name: data.name,
      email: data.email,
      createdBy: this.em.getReference(User, userId),
    });

    await this.em.persistAndFlush(customer);

    return customer;
  }

  @Transactional()
  async remove(id: string) {
    const customer = await this.em.findOne(Customer, { id });
    if (!customer) {
      return false;
    }
    await this.em.removeAndFlush(customer);
    return true;
  }

  @Transactional()
  async update(id: string, data: UpdateCustomerRequestDto) {
    const customer = await this.em.findOne(Customer, { id });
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

    await this.em.flush();
    return customer;
  }
}
