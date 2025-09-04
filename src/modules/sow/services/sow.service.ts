import { ScopeOfWork, SOWGroup, User } from '@/entities';
import { EntityManager } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';
import { CreateScopeOfWorkRequestDto, ListSOWQueryDto } from '../dto/sow.dto';
import { EntityNotFoundException } from '@/common/error/common.errors';

@Injectable()
export class SowService {
  constructor(private readonly em: EntityManager) {}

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
      {},
      {
        populate: ['sowGroup'],
        limit: query.take,
        offset: (query.page || 0) * (query.take || 0),
        orderBy: { createdAt: 'DESC' },
      },
    );
  }

  async findOne(id: string) {
    const sow = await this.em.findOne(ScopeOfWork, { id });
    if (!sow) {
      throw new EntityNotFoundException('Scope of Work');
    }
    return sow;
  }

  async delete(id: string) {
    const sow = await this.em.findOne(ScopeOfWork, { id });
    if (!sow) {
      throw new EntityNotFoundException('Scope of Work');
    }
    await this.em.remove(sow).flush();

    return true;
  }
}
