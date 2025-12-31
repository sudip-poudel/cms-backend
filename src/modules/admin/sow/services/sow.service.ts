import { ScopeOfWork, SOWGroup, User } from '@/entities';
import { assign, EntityManager, Transactional } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';
import {
  CreateScopeOfWorkRequestDto,
  ListSOWQueryDto,
  UpdateScopeOfWorkRequestDto,
} from '../dto/sow.dto';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { dateFilter } from '@/common/utils/dateFilter';

@Injectable()
export class AdminSowService {
  constructor(private readonly em: EntityManager) {}

  @Transactional()
  async create(userId: string, data: CreateScopeOfWorkRequestDto) {
    if (data.sowGroupId) {
      const sowGroup = await this.em.findOne(SOWGroup, { id: data.sowGroupId });

      if (!sowGroup) {
        throw new EntityNotFoundException('SOW Group');
      }
    }

    const sow = this.em.create(ScopeOfWork, {
      title: data.title,
      description: data.description,
      sowGroup: data.sowGroupId
        ? this.em.getReference(SOWGroup, data.sowGroupId)
        : null,
      createdBy: this.em.getReference(User, userId),
    });

    await this.em.flush();
    return sow;
  }

  findMany(query: ListSOWQueryDto) {
    return this.em.findAndCount(
      ScopeOfWork,
      {
        createdAt: dateFilter(query.dateFrom, query.dateTo),
        title: query.search ? { $ilike: `%${query.search}%` } : undefined,
      },
      {
        populate: ['sowGroup'],
        limit: query.take,
        offset: (query.page || 0) * (query.take || 0),
        orderBy: { createdAt: 'DESC' },
      },
    );
  }

  async findOne(id: string) {
    const sow = await this.em.findOne(
      ScopeOfWork,
      { id },
      { populate: ['sowGroup'] },
    );
    if (!sow) {
      throw new EntityNotFoundException('Scope of Work');
    }
    return sow;
  }

  @Transactional()
  async update(id: string, data: UpdateScopeOfWorkRequestDto) {
    const sow = await this.em.findOne(ScopeOfWork, { id });

    if (!sow) {
      throw new EntityNotFoundException('Scope of Work');
    }

    if (data.sowGroupId) {
      const sow = await this.em.findOne(SOWGroup, { id: data.sowGroupId });
      if (!sow) {
        throw new EntityNotFoundException('Scope Of Work Group');
      }
    }

    assign(sow, data, { ignoreUndefined: true });
    await this.em.flush();

    return sow;
  }

  @Transactional()
  async delete(id: string) {
    const sow = await this.em.findOne(ScopeOfWork, { id });
    if (!sow) {
      throw new EntityNotFoundException('Scope of Work');
    }
    await this.em.remove(sow).flush();

    return true;
  }
}
