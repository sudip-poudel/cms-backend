import { ScopeOfWork, SOWGroup } from '@/entities';
import { assign, EntityManager, Transactional } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';
import {
  CreateScopeOfWorkGroupRequestDto,
  ListSOWGroupQueryDto,
  UpdateSowGroupRequestDto,
} from '../dto/sowGroup.dto';
import { EntityNotFoundException } from '@/common/error/common.errors';

@Injectable()
export class AdminSowGroupService {
  constructor(private readonly em: EntityManager) {}

  @Transactional()
  async create(data: CreateScopeOfWorkGroupRequestDto) {
    const sowGroup = this.em.create(SOWGroup, {
      title: data.title,
      description: data.description,
    });

    await this.em.flush();
    return sowGroup;
  }

  findMany(filters: ListSOWGroupQueryDto) {
    return this.em.findAndCount(
      SOWGroup,
      {
        title: filters.search ? { $ilike: `%${filters.search}%` } : undefined,
      },
      {
        limit: filters.take,
        offset: (filters.page || 0) * (filters.take || 0),
        orderBy: { createdAt: 'DESC' },
      },
    );
  }

  async findOne(id: string) {
    const sow = await this.em.findOne(
      SOWGroup,
      { id },
      { populate: ['scopesOfWork'] },
    );
    if (!sow) {
      throw new EntityNotFoundException('Scope of Work');
    }
    return sow;
  }

  @Transactional()
  async update(id: string, data: UpdateSowGroupRequestDto) {
    const sow = await this.em.findOne(SOWGroup, { id });

    if (!sow) {
      throw new EntityNotFoundException('Scope of Work');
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
