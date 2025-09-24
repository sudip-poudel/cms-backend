import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { JobService } from './job.service';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { PermissionAction, PermissionResource } from '@/types/permission';
import {
  CreateJobRequestDto,
  GetJobResponseDto,
  ListJobQuery,
  ListJobResponseDto,
  StartJobRequestDto,
} from './job.dto';
import { SUCCESS } from '@/common/constants/successResponse';
import { getPaginationResponse } from '@/common/utils/pagination.util';
import { IdDto } from '@/common/dto/idName.dto';
import { ValidateResponse } from '@/common/decorators';
import { MessageResponseWithIdDataDto } from '@/common/dto/response.dto';
import { Ctx, StaffRequestContext } from '@/common/decorators/ctx.decorator';
import { UpdateChecklistSowRequestDto } from '../user/dto/user.dto';
import { FilesInterceptor } from '@nestjs/platform-express';

@Controller('job')
export class JobController {
  constructor(private readonly jobService: JobService) {}

  @Get('')
  @Require(
    {
      recource: PermissionResource.GENERAL,
      action: PermissionAction.VIEW,
    },
    {
      recource: PermissionResource.MANAGER,
      action: PermissionAction.VIEW,
    },
  )
  @ValidateResponse(ListJobResponseDto)
  async jobs(@Query() query: ListJobQuery): Promise<ListJobResponseDto> {
    const [jobs, total] = await this.jobService.findMany(query);

    return {
      message: SUCCESS.EntityFetched('Jobs'),
      data: jobs.map((j) => ({
        id: j.id,
        title: j.title,
        description: j.description,
        jobNumber: j.jobNumber,
        startAt: j.startAt.toISOString(),
        createdAt: j.createdAt.toISOString(),
        site: j.site
          ? {
              id: j.site.id,
              address: j.site.location.lineOne,
              city: j.site.location.city,
            }
          : null,
      })),
      pagination: getPaginationResponse(jobs, total, query),
    };
  }

  @Get(':id')
  @Require(
    {
      recource: PermissionResource.GENERAL,
      action: PermissionAction.VIEW,
    },
    {
      recource: PermissionResource.MANAGER,
      action: PermissionAction.VIEW,
    },
  )
  @ValidateResponse(GetJobResponseDto)
  async job(@Param() param: IdDto): Promise<GetJobResponseDto> {
    const job = await this.jobService.findOne(param.id);

    return {
      message: SUCCESS.EntityFetched('Job'),
      data: {
        id: job.id,
        title: job.title,
        description: job.description,
        jobNumber: job.jobNumber,
        startAt: job.startAt.toISOString(),
        createdAt: job.createdAt.toISOString(),
        site: job.site
          ? {
              id: job.site.id,
              address: job.site.location.lineOne,
              city: job.site.location.city,
            }
          : null,
        checklists: job.checklists.getItems().map((c) => ({
          id: c.id,
          name: c.scopeOfWork.title,
          status: c.status,
          attachments: c.attachments.map((a) => ({
            id: a.id,
            url: a.url,
            name: a.name,
          })),
        })),
      },
    };
  }

  @Post('')
  @Require({
    recource: PermissionResource.ADMIN,
    action: PermissionAction.EDIT,
  })
  @ValidateResponse(MessageResponseWithIdDataDto)
  async createJob(
    @Ctx('staff') ctx: StaffRequestContext,
    @Body() body: CreateJobRequestDto,
  ): Promise<MessageResponseWithIdDataDto> {
    const job = await this.jobService.create(ctx.data.userId, body);
    return {
      message: SUCCESS.EntityCreated('Job'),
      data: { id: job.id },
    };
  }

  @Patch('checklistSow/:id')
  @Require(
    {
      recource: PermissionResource.ADMIN,
      action: PermissionAction.EDIT,
    },
    {
      recource: PermissionResource.GENERAL,
      action: PermissionAction.EDIT,
    },
  )
  @UseInterceptors(FilesInterceptor('attachments'))
  @ValidateResponse(MessageResponseWithIdDataDto)
  async updateChecklistSow(
    @Ctx('staff') ctx: StaffRequestContext,
    @Body() body: UpdateChecklistSowRequestDto,
    @Param() param: IdDto,
    @UploadedFiles() files: Express.Multer.File[],
  ): Promise<MessageResponseWithIdDataDto> {
    if (files && files.length > 0) {
      body.attachments = files;
    }
    await this.jobService.updateChecklist(param.id, ctx.data.staffId, body);
    return {
      message: SUCCESS.EntityUpdated('Checklist Sow'),
      data: { id: param.id },
    };
  }

  @Post('start')
  @Require({
    recource: PermissionResource.GENERAL,
    action: PermissionAction.EDIT,
  })
  @ValidateResponse(MessageResponseWithIdDataDto)
  async startJob(
    @Ctx('staff') ctx: StaffRequestContext,
    @Body() body: StartJobRequestDto,
  ): Promise<MessageResponseWithIdDataDto> {
    await this.jobService.startJob(ctx.data.staffId, body);
    return {
      message: SUCCESS.EntityUpdated('Job Started'),
      data: { id: body.jobId },
    };
  }
}
