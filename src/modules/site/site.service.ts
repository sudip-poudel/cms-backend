import { assign, EntityManager } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';
import {
  CreateSiteRequestDto,
  ListSiteQueryDto,
  UpdateSiteRequestDto,
} from './site.dto';
import { Location, Site, Staff, User } from '@/entities';
import { PermissionResource } from '@/types/permission';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { Transaction } from '@/common/decorators/transaction.decorator';

@Injectable()
export class SiteService {
  constructor(private readonly em: EntityManager) {}

  @Transaction()
  async create(userId: string, data: CreateSiteRequestDto) {
    const client = await this.em.findOne(Staff, {
      permissions: { recource: PermissionResource.MANAGER },
    });

    if (!client) {
      throw new EntityNotFoundException('Client');
    }

    const site = this.em.create(Site, {
      belongsTo: client,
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
        populate: ['location'],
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
        populate: ['location', 'belongsTo.user', 'createdBy'],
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
