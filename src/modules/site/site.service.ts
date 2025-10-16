import { assign, EntityManager } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';
import {
  CreateSiteRequestDto,
  ListSiteQueryDto,
  UpdateSiteRequestDto,
} from './site.dto';
import { Location, Site, User } from '@/entities';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { Transaction } from '@/common/decorators/transaction.decorator';
import { Customer } from '@/entities/customer.entity';

@Injectable()
export class SiteService {
  constructor(private readonly em: EntityManager) {}

  @Transaction()
  async create(userId: string, data: CreateSiteRequestDto) {
    const customer = await this.em.findOne(Customer, {
      id: data.customerId,
    });

    if (!customer) {
      throw new EntityNotFoundException('Client');
    }

    const site = this.em.create(Site, {
      customer: customer,
      createdBy: this.em.getReference(User, userId),
      title: data.title,
      location: this.em.create(Location, data.location),
      description: data.description,
    });

    await this.em.flush();
    return site;
  }

  async findOne(id: string) {
    const site = await this.em.findOne(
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

  async findMany(filters: ListSiteQueryDto) {
    return this.em.findAndCount(
      Site,
      {
        title: filters.search ? { $ilike: `%${filters.search}%` } : undefined,
      },
      {
        populate: ['location', 'customer', 'createdBy'],
        limit: filters.take,
        offset: (filters.page || 0) * (filters.take || 0),
      },
    );
  }

  async update(id: string, data: UpdateSiteRequestDto) {
    const site = await this.em.findOne(
      Site,
      { id },
      { populate: ['location'] },
    );

    if (!site) {
      throw new EntityNotFoundException('Site');
    }

    assign(site, data, { ignoreUndefined: true });

    await this.em.flush();
    return site;
  }
}
