import { EntityManager } from '@mikro-orm/core';
import { Injectable } from '@nestjs/common';
import { CreateJobRequestDto, ListJobQuery } from './job.dto';
import { unique } from '@/common/utils/unique';
import {
  AssetFor,
  AssetType,
  CheckListSows,
  Job,
  ScopeOfWork,
  Site,
  Staff,
  User,
} from '@/entities';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { UpdateChecklistSowRequestDto } from '../user/dto/user.dto';
import { AssetService } from '../asset/asset.service';

@Injectable()
export class JobService {
  constructor(
    private readonly em: EntityManager,
    private assetService: AssetService,
  ) {}

  async create(userId: string, data: CreateJobRequestDto) {
    const sowIds = unique(data.checklist.sowIds);

    const sows = await this.em.find(ScopeOfWork, { id: { $in: sowIds } });

    if (sowIds.length !== sows.length) {
      throw new EntityNotFoundException('Scope of Work');
    }

    const client = await this.em.findOne(Staff, { id: data.clientId });
    if (!client) {
      throw new EntityNotFoundException('Client');
    }

    const site = await this.em.findOne(Site, {
      id: data.siteId,
      belongsTo: client,
    });

    if (!site) {
      throw new EntityNotFoundException('Site');
    }

    const job = this.em.create(Job, {
      title: data.title,
      description: data.description,
      site,
      startAt: data.startAt,
      createdBy: this.em.getReference(User, userId),
      checklist: {
        name: data.checklist.title,
        createdBy: this.em.getReference(User, userId),
        checklistSows: [],
      },
    });

    sows.forEach((sow) => {
      const checklistSow = this.em.create(CheckListSows, {
        scopeOfWork: sow,
        attachments: [],
        checklist: job.checklist,
      });
      job.checklist.checklistSows.add(checklistSow);
    });

    await this.em.persistAndFlush(job);

    return job;
  }

  async findMany(filters: ListJobQuery) {
    return this.em.findAndCount(
      Job,
      {
        title: filters.search ? { $like: `%${filters.search}%` } : undefined,
      },
      {
        populate: ['site', 'site.belongsTo', 'createdBy'],
        orderBy: { createdAt: 'DESC' },
        limit: filters.take,
        offset: (filters.take || 0) * (filters.page || 0),
      },
    );
  }

  async findOne(id: string) {
    const job = await this.em.findOne(
      Job,
      { id },
      {
        populate: [
          'site',
          'site.belongsTo',
          'checklist',
          'checklist.checklistSows',
          'checklist.checklistSows.scopeOfWork',
        ],
      },
    );
    if (!job) {
      throw new EntityNotFoundException('Job');
    }
    return job;
  }

  async updateChecklistSow(id: string, data: UpdateChecklistSowRequestDto) {
    const checklistSow = await this.em.findOne(
      CheckListSows,
      { id },
      { populate: ['attachments'] },
    );
    if (!checklistSow) {
      throw new EntityNotFoundException('Checklist SOW');
    }

    if (data.status) {
      checklistSow.status = data.status;
    }

    if (data.attachments && data.attachments.length > 0) {
      const assetsPromise = data.attachments.map((file) =>
        this.assetService.create({
          assetType: AssetType.IMAGE,
          assetFor: AssetFor.CHECKLIST_SOW,
          file,
        }),
      );

      const assets = await Promise.all(assetsPromise);

      checklistSow.attachments.add(assets);
    }

    await this.em.persistAndFlush(checklistSow);
    return checklistSow;
  }
}
