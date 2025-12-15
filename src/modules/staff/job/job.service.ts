import { EntityManager } from '@mikro-orm/core';
import { Injectable } from '@nestjs/common';
import {
  ListJobQueryDto,
  StaffUpdateJobStatusRequestDto,
  StartJobRequestDto,
} from './job.dto';
import { AssetFor, AssetType, Checklist, Job, User } from '@/entities';
import {
  EntityNotFoundException,
  GeneralException,
} from '@/common/error/common.errors';
import { AssetService } from '../../asset/asset.service';
import { JobStatus, ScopeOfWorkStatus } from '@/entities/types';
import { dateFilter } from '@/common/utils/dateFilter';
import { locationDistance } from '@/common/utils/locationDistance';
import { AppConfig } from '@/configuration/config';
import { ConfigService } from '@nestjs/config';
import { decodePayload } from '@/common/utils/jwt';
import { UpdateChecklistSowRequestDto } from '@/modules/admin/user/dto/user.dto';

@Injectable()
export class StaffJobService {
  constructor(
    private readonly em: EntityManager,
    private configService: ConfigService<AppConfig, true>,
    private assetService: AssetService,
  ) {}

  async findMany(staffId: string, filters: ListJobQueryDto) {
    return this.em.findAndCount(
      Job,
      {
        startAt: dateFilter(filters.dateFrom, filters.dateTo),
        site: {
          customer: filters.customerId,
        },
        assignedTo: this.em.getReference(User, staffId),
        status: filters.status,
        title: filters.search ? { $like: `%${filters.search}%` } : undefined,
      },
      {
        populate: [
          'site.location',
          'site.customer',
          'site',
          'createdBy',
          'assignedTo',
        ],
        orderBy: { createdAt: 'DESC' },
        limit: filters.take,
        offset: (filters.take || 0) * (filters.page || 0),
      },
    );
  }

  async findOne(id: string, staffId: string) {
    const job = await this.em.findOne(
      Job,
      { id, assignedTo: this.em.getReference(User, staffId) },
      {
        populate: [
          'site.customer',
          'site.location',
          'checklists.attachments',
          'assignedTo',
        ],
      },
    );
    if (!job) {
      throw new EntityNotFoundException('Job');
    }
    return job;
  }

  async updateChecklist(
    id: string,
    staffId: string,
    data: UpdateChecklistSowRequestDto,
  ) {
    const checklistSow = await this.em.findOne(
      Checklist,
      {
        id,
        job: {
          assignedTo: this.em.getReference(User, staffId),
          status: JobStatus.IN_PROGRESS,
        },
      },
      { populate: ['attachments'] },
    );
    if (!checklistSow) {
      throw new EntityNotFoundException('Checklist SOW');
    }

    if (data.status === ScopeOfWorkStatus.CANCELLED && !data.remarks) {
      throw new GeneralException('Remarks is required when cancelling SOW');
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

  async startJob(staffId: string, data: StartJobRequestDto) {
    const job = await this.em.findOne(
      Job,
      {
        id: data.jobId,
        assignedTo: this.em.getReference(User, staffId),
        status: JobStatus.SCHEDULED,
      },
      { populate: ['site', 'site.customer'] },
    );

    if (!job) {
      throw new EntityNotFoundException('Job');
    }

    if (!job.site) {
      throw new EntityNotFoundException('Job Site');
    }

    if (job.startAt > new Date()) {
      throw new GeneralException('Job cannot be started before scheduled time');
    }

    const payload = decodePayload<string>(
      data.token,
      this.configService.get('jwtSecret', { infer: true }),
    );

    // Unwrap the Ref<> to access the customer entity
    // const site = job.site.unwrap();
    // const customer = site.customer.unwrap();

    const site = job.site.unwrap();
    const customer = site.customer.unwrap();

    if (!payload.valid || payload.data !== customer.id) {
      throw new GeneralException('Invalid QR Token');
    }

    const staffLocation = {
      latitude: data.latitude,
      longitude: data.longitude,
    };

    const siteLocation = {
      latitude: job.site.$.location.latitude,
      longitude: job.site.$.location.longitude,
    };

    const distance = locationDistance(staffLocation, {
      latitude: +siteLocation.latitude,
      longitude: +siteLocation.longitude,
    });

    if (distance > site.location.tolerableRadius) {
      throw new GeneralException('You are not within the job location radius');
    }

    job.status = JobStatus.IN_PROGRESS;

    await this.em.persistAndFlush(job);
    return job;
  }

  async updateJobStatus(
    staffId: string,
    jobId: string,
    data: StaffUpdateJobStatusRequestDto,
  ) {
    const job = await this.em.findOne(
      Job,
      {
        id: jobId,
        assignedTo: this.em.getReference(User, staffId),
      },
      {
        populate: ['checklists'],
      },
    );
    if (!job) {
      throw new EntityNotFoundException('Job');
    }

    if (job.status === data.status) {
      return job;
    }

    if (job.status === JobStatus.COMPLETED) {
      const allChecklistProcessed = job.checklists
        .getItems()
        .reduce(
          (a, curr) =>
            (a =
              [
                ScopeOfWorkStatus.CANCELLED,
                ScopeOfWorkStatus.COMPLETED,
              ].includes(curr.status) && a),
          true,
        );

      if (!allChecklistProcessed) {
        throw new GeneralException('Some Checklists not processed');
      }
    }

    job.status = data.status;

    await this.em.persistAndFlush(job);

    return job;
  }
}
