import { EntityManager, sql } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';
import {
  AdminGetJobSummaryQueryDto,
  CreateJobRequestDto,
  ListJobQueryDto,
  StartJobRequestDto,
  UpdateJobRequestDto,
} from './job.dto';
import { unique } from '@/common/utils/unique';
import {
  AssetFor,
  AssetType,
  Checklist,
  Job,
  JobRequest,
  ScopeOfWork,
  Site,
  SiteCleaner,
  User,
} from '@/entities';
import {
  EntityNotFoundException,
  GeneralException,
} from '@/common/error/common.errors';
import { AssetService } from '../../asset/asset.service';
import { JobStatus, ScopeOfWorkStatus } from '@/entities/types';
import { dateFilter } from '@/common/utils/dateFilter';
import { locationDistance } from '@/common/utils/locationDistance';
import { Customer } from '@/entities/customer.entity';
import { UserRole } from '@/entities/types/user';
import { ConnectionService } from '@/connection.service';
import { RequestContext } from '@/common/requestContext';
import { AppConfig } from '@/configuration/config';
import { ConfigService } from '@nestjs/config';
import { decodePayload } from '@/common/utils/jwt';
import { UpdateChecklistSowRequestDto } from '../user/dto/user.dto';
import { EntityPatcherService } from '@/common/entityPatcher.service';
import { UserRequestContext } from '@/common/decorators/ctx.decorator';
import { EventService } from '@/modules/event/event.service';
import { JobAssignedEvent } from '@/modules/event/payloads/jobAssigned.event';
import { JobUpdatedEvent } from '@/modules/event/payloads/jobUpdated.event';
import { JobDeletedEvent } from '@/modules/event/payloads/jobDeleted.event';
import { JobCreatedEvent } from '@/modules/event/payloads/jobCreated.event';

@Injectable()
export class AdminJobService {
  constructor(
    private readonly em: EntityManager,
    private connection: ConnectionService,
    private configService: ConfigService<AppConfig, true>,
    private assetService: AssetService,
    private eventService: EventService,
    private entityPatcher: EntityPatcherService,
  ) {}

  async create(
    ctx: UserRequestContext,
    userId: string,
    data: CreateJobRequestDto,
  ) {
    const userData = ctx.data;

    const sowIds = unique(data.checklists.map((s) => s.sowId));

    const sows = await this.em.find(ScopeOfWork, { id: { $in: sowIds } });

    if (sowIds.length !== sows.length) {
      throw new EntityNotFoundException('Scope of Work');
    }

    const customer = await this.em.findOne(Customer, {
      id: data.customerId,
      ...(userData.type === UserRole.MANAGER
        ? { managers: { $some: { id: userData.managerId } } }
        : {}),
    });
    if (!customer) {
      throw new EntityNotFoundException('Client');
    }

    const site = await this.em.findOne(Site, {
      id: data.siteId,
      customer,
    });

    if (!site) {
      throw new EntityNotFoundException('Site');
    }

    const job = this.em.create(Job, {
      title: data.title,
      description: data.description,
      site,
      checklists: data.checklists.map((c) => ({
        scopeOfWork: this.em.getReference(ScopeOfWork, c.sowId),
        remarks: c.remarks,
        attachments: [],
      })),
      startAt: data.startAt,
      createdBy: this.em.getReference(User, userId),
    });

    if (data.jobRequestId) {
      const jobRequest = await this.em.findOne(JobRequest, {
        id: data.jobRequestId,
      });
      if (!jobRequest) {
        throw new EntityNotFoundException('Job Request');
      }
      jobRequest.isApproved = true;

      this.em.persist(jobRequest);
    }
    await this.em.persistAndFlush(job);

    await this.eventService.emit(
      'jobCreated',
      new JobCreatedEvent({
        userId,
        jobId: job.id,
      }),
    );

    return job;
  }

  async findMany(ctx: UserRequestContext, filters: ListJobQueryDto) {
    const user = ctx.data;

    if (user.type === UserRole.MANAGER) {
      const assignedCustomers = await this.em.find(Customer, {
        managers: { $some: { id: user.managerId } },
      });

      if (filters.customerId) {
        filters.customerId = assignedCustomers
          .map((c) => c.id)
          .includes(filters.customerId)
          ? filters.customerId
          : undefined;
      }
    }

    return this.em.findAndCount(
      Job,
      {
        site: {
          customer:
            user.type === UserRole.MANAGER
              ? { managers: { $some: { id: user.managerId } } }
              : filters.customerId,
        },
        assignedTo: filters.staffId,
        title: filters.search ? { $like: `%${filters.search}%` } : undefined,
        startAt: dateFilter(filters.dateFrom, filters.dateTo),
        status: { $in: filters.status },
      },
      {
        populate: ['site.location', 'site.customer', 'createdBy', 'assignedTo'],
        orderBy: { createdAt: 'DESC' },
        limit: filters.take,
        offset: (filters.take || 0) * (filters.page || 0),
      },
    );
  }

  async findOne(ctx: UserRequestContext, id: string) {
    const data = ctx.data;

    const job = await this.em.findOne(
      Job,
      {
        id,
        ...(data.type === UserRole.MANAGER
          ? {
              site: {
                customer: { managers: { $some: { id: data.managerId } } },
              },
            }
          : {}),
      },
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

  async assignJob(ctx: RequestContext, jobId: string, staffId: string) {
    const em = this.connection.db(ctx);
    const job = await em.findOne(
      Job,
      { id: jobId },
      {
        populate: ['assignedTo'],
      },
    );
    if (!job) {
      throw new EntityNotFoundException('Job');
    }

    // const cleaner = await em.findOne(User, {
    //   id: staffId,
    //   role: UserRole.CLEANER,
    // });

    const siteCleaner = await em.findOne(SiteCleaner, {
      cleaner: {
        user: em.getReference(User, staffId),
      },
    });

    if (!siteCleaner) {
      throw new EntityNotFoundException('Staff');
    }

    job.assignedTo = em.getReference(User, staffId);
    await em.persistAndFlush(job);

    await this.eventService.emit(
      'jobAssigned',
      new JobAssignedEvent({
        fromUserId: job.assignedTo.id,
        toUserId: staffId,
        userId: ctx.data.userId,
        jobId: job.id,
      }),
    );
    return job;
  }

  async startJob(staffId: string, data: StartJobRequestDto) {
    const job = await this.em.findOne(
      Job,
      {
        id: data.jobId,
        assignedTo: this.em.getReference(User, staffId),
        status: JobStatus.SCHEDULED,
        startAt: dateFilter(undefined, data.startedAt),
      },
      { populate: ['site', 'site.location'] },
    );

    if (!job) {
      throw new EntityNotFoundException('Job');
    }

    if (!job.site) {
      throw new EntityNotFoundException('Job Site');
    }

    const payload = decodePayload<string>(
      data.token,
      this.configService.get('jwtSecret', { infer: true }),
    );

    if (!payload.valid || payload.data !== job.site.unwrap().customer.id) {
      throw new GeneralException('Invalid QR Token');
    }

    const staffLocation = {
      latitude: data.latitude,
      longitude: data.longitude,
    };

    const siteLocation = {
      latitude: job.site.unwrap().location.latitude,
      longitude: job.site.unwrap().location.longitude,
    };

    const distance = locationDistance(staffLocation, {
      latitude: +siteLocation.latitude,
      longitude: +siteLocation.longitude,
    });

    if (distance > job.site.unwrap().location.tolerableRadius) {
      throw new GeneralException('You are not within the job location radius');
    }

    job.status = JobStatus.IN_PROGRESS;

    await this.em.persistAndFlush(job);
    return job;
  }

  async update(ctx: RequestContext, jobId: string, data: UpdateJobRequestDto) {
    const em = this.connection.db(ctx);
    const job = await em.findOne(Job, { id: jobId });
    if (!job) {
      throw new EntityNotFoundException('Job');
    }
    const diff = this.entityPatcher.patchAndGenerateDiff(job, data);

    await em.persistAndFlush(job);

    if (diff.length > 0) {
      await this.eventService.emit(
        'jobUpdated',
        new JobUpdatedEvent({
          userId: ctx.data.userId,
          jobId: job.id,
          diff,
        }),
      );
    }
  }

  async completeJob(staffId: string, jobId: string) {
    const job = await this.em.findOne(
      Job,
      {
        id: jobId,
        assignedTo: this.em.getReference(User, staffId),
        status: JobStatus.IN_PROGRESS,
      },
      {
        populate: ['checklists'],
      },
    );

    if (!job) {
      throw new EntityNotFoundException('Job');
    }

    const allChecklistProcessed = job.checklists
      .getItems()
      .reduce(
        (a, curr) =>
          (a =
            [ScopeOfWorkStatus.CANCELLED, ScopeOfWorkStatus.COMPLETED].includes(
              curr.status,
            ) && a),
        true,
      );

    if (!allChecklistProcessed) {
      throw new GeneralException('Some Checklists not processed');
    }
    job.status = JobStatus.COMPLETED;

    await this.em.persistAndFlush(job);
  }

  async summary(_ctx: RequestContext, filters?: AdminGetJobSummaryQueryDto) {
    const jobByStatus: {
      status: JobStatus;
      count: string;
    }[] = await this.em
      .createQueryBuilder(Job, 'j')
      .select('status')
      .where({
        createdAt: dateFilter(filters?.dateFrom, filters?.dateTo),
      })
      .addSelect([sql`COUNT(*) as count`])
      .groupBy('status')
      .execute('all', true);

    return jobByStatus;
  }

  async delete(ctx: RequestContext, jobId: string) {
    const em = this.connection.db(ctx);
    const job = await em.findOne(Job, { id: jobId });
    if (!job) {
      throw new EntityNotFoundException('Job');
    }

    await em.removeAndFlush(job);

    await this.eventService.emit(
      'jobDeleted',
      new JobDeletedEvent({
        userId: ctx.data.userId,
        jobTitle: job.title,
      }),
    );
  }
}
