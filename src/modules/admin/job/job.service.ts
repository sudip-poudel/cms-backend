import { EntityManager, sql } from '@mikro-orm/postgresql';
import { HttpStatus, Injectable } from '@nestjs/common';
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
import { ConnectionService } from '@/connection.service';
import { RequestContext } from '@/common/requestContext';
import { AppConfig } from '@/configuration/config';
import { ConfigService } from '@nestjs/config';
import { decodePayload } from '@/common/utils/jwt';
import { UpdateChecklistSowRequestDto } from '../user/dto/user.dto';
import { EntityPatcherService } from '@/common/entityPatcher.service';
import { EventService } from '@/modules/event/event.service';
import { JobAssignedEvent } from '@/modules/event/payloads/jobAssigned.event';
import { JobUpdatedEvent } from '@/modules/event/payloads/jobUpdated.event';
import { JobDeletedEvent } from '@/modules/event/payloads/jobDeleted.event';
import { JobCreatedEvent } from '@/modules/event/payloads/jobCreated.event';
import { AuthorizationService } from '../authorization/auhorization.service';
import { QrCodePayload } from '@/types/common';

@Injectable()
export class AdminJobService {
  constructor(
    private connection: ConnectionService,
    private configService: ConfigService<AppConfig, true>,
    private assetService: AssetService,
    private eventService: EventService,
    private authZ: AuthorizationService,
    private entityPatcher: EntityPatcherService,
  ) {}

  async create(ctx: RequestContext, userId: string, data: CreateJobRequestDto) {
    const em = this.connection.db(ctx);

    const sowIds = unique(data.checklists.map((s) => s.sowId));

    const sows = await em.find(ScopeOfWork, { id: { $in: sowIds } });

    if (sowIds.length !== sows.length) {
      throw new EntityNotFoundException('Scope of Work');
    }

    const site = await em.findOne(Site, {
      id: data.siteId,
      customer: {
        id: data.customerId,
      },
    });

    const canAccessSite = site
      ? await this.authZ.canAccessSite(ctx, {
          userId,
          siteId: site.id,
        })
      : false;

    if (!canAccessSite || !site) {
      throw new EntityNotFoundException('Site');
    }

    const job = em.create(Job, {
      title: data.title,
      description: data.description,
      site,
      checklists: data.checklists.map((c) => ({
        scopeOfWork: em.getReference(ScopeOfWork, c.sowId),
        remarks: c.remarks,
        attachments: [],
      })),
      startAt: data.startAt,
      createdBy: em.getReference(User, userId),
    });

    if (data.jobRequestId) {
      const jobRequest = await em.findOne(JobRequest, {
        id: data.jobRequestId,
      });
      if (!jobRequest) {
        throw new EntityNotFoundException('Job Request');
      }
      jobRequest.isApproved = true;

      em.persist(jobRequest);
    }
    await em.persistAndFlush(job);

    await this.eventService.emit(
      'jobCreated',
      new JobCreatedEvent({
        userId,
        jobId: job.id,
      }),
    );

    return job;
  }

  async findMany(
    ctx: RequestContext,
    userId: string,
    filters: ListJobQueryDto,
  ) {
    const em = this.connection.db(ctx);

    const siteScope = await this.authZ.getSiteScope(ctx, userId);

    if (filters.customerId) {
      const customerScope = await this.authZ.getCustomerScope(ctx, userId);
      if (
        !customerScope.all &&
        !customerScope.customerIds.includes(filters.customerId)
      ) {
        filters.customerId = undefined;
      }
    }

    if (filters.siteId) {
      if (!siteScope.all && !siteScope.siteIds.includes(filters.siteId)) {
        filters.siteId = undefined;
      }
    }

    return em.findAndCount(
      Job,
      {
        site: {
          id: filters.siteId
            ? filters.siteId
            : siteScope.all
              ? undefined
              : { $in: siteScope.siteIds },

          customer: filters.customerId ? filters.customerId : undefined,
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

  async findOne(ctx: RequestContext, userId: string, id: string) {
    const em = this.connection.db(ctx);

    const where = await this.authZ.withSiteScope<Job>(
      ctx,
      userId,
      {
        id,
      },
      (siteIds) => ({
        site: { id: { $in: siteIds } },
      }),
    );

    const job = await em.findOne(Job, where, {
      populate: [
        'site.customer',
        'site.location',
        'checklists.attachments',
        'assignedTo',
      ],
    });
    if (!job) {
      throw new EntityNotFoundException('Job');
    }
    return job;
  }

  async updateChecklist(
    ctx: RequestContext,
    id: string,
    staffId: string,
    data: UpdateChecklistSowRequestDto,
  ) {
    const em = this.connection.db(ctx);

    const checklistSow = await em.findOne(
      Checklist,
      {
        id,
        job: {
          assignedTo: em.getReference(User, staffId),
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

    await em.persistAndFlush(checklistSow);
    return checklistSow;
  }

  async assignJob(
    ctx: RequestContext,
    userId: string,
    jobId: string,
    staffId: string,
  ) {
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

    const canAccessSite = job.site
      ? await this.authZ.canAccessSite(ctx, {
          userId,
          siteId: job.site.id,
        })
      : false;

    if (!canAccessSite) {
      throw new EntityNotFoundException('Job');
    }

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

  async startJob(
    ctx: RequestContext,
    staffId: string,
    data: StartJobRequestDto,
  ) {
    const em = this.connection.db(ctx);

    const job = await em.findOne(
      Job,
      {
        id: data.jobId,
        assignedTo: em.getReference(User, staffId),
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

    const payload = decodePayload<QrCodePayload>(
      data.token,
      this.configService.get('jwtSecret', { infer: true }),
    );

    if (
      !payload.valid ||
      payload.data.entityType !== 'site' ||
      payload.data.entityId !== job.site.id
    ) {
      throw new GeneralException('Invalid QR Token', HttpStatus.NOT_ACCEPTABLE);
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

    await em.persistAndFlush(job);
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

  async completeJob(ctx: RequestContext, staffId: string, jobId: string) {
    const em = this.connection.db(ctx);

    const job = await em.findOne(
      Job,
      {
        id: jobId,
        assignedTo: em.getReference(User, staffId),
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

    await em.persistAndFlush(job);
  }

  async summary(ctx: RequestContext, filters?: AdminGetJobSummaryQueryDto) {
    const em = this.connection.db(ctx);

    const jobByStatus: {
      status: JobStatus;
      count: string;
    }[] = await em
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
