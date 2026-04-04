import {
  Body,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { AdminJobService } from './job.service';
import { Require } from '@/common/decorators/requiredRole.decorator';
import {
  AdminGetJobSummaryQueryDto,
  AdminGetJobSummaryResponseDto,
  AssignJobParamsDto,
  CreateJobRequestDto,
  GetJobResponseDto,
  ListJobQueryDto,
  ListJobResponseDto,
  UpdateJobRequestDto,
} from './job.dto';
import { SUCCESS } from '@/common/constants/successResponse';
import { getPaginationResponse } from '@/common/utils/pagination.util';
import { IdDto } from '@/common/dto/idName.dto';
import { ValidateResponse } from '@/common/decorators';
import { MessageResponseWithIdDataDto } from '@/common/dto/response.dto';
import { Ctx, UserRequestContext } from '@/common/decorators/ctx.decorator';
import { FilesInterceptor } from '@nestjs/platform-express';
import { Transaction } from '@/common/decorators/transaction.decorator';
import { UpdateChecklistSowRequestDto } from '../user/dto/user.dto';
import { ControllerAdmin } from '@/common/decorators/controller.decorator';
import { Throws } from '@/common/decorators/throws.decorator';
import { NotAuthorizedException } from '@/common/error/common.errors';

@ControllerAdmin('job')
export class AdminJobController {
  constructor(private readonly jobService: AdminJobService) {}

  @Get('')
  @Require('admin', 'manager')
  @ValidateResponse(ListJobResponseDto)
  @Throws(NotAuthorizedException)
  async jobs(
    @Ctx('user') ctx: UserRequestContext,
    @Query() query: ListJobQueryDto,
  ): Promise<ListJobResponseDto> {
    const [jobs, total] = await this.jobService.findMany(
      ctx,
      ctx.data.userId,
      query,
    );

    return {
      message: SUCCESS.EntityFetched('Jobs'),
      data: jobs.map((j) => ({
        id: j.id,
        title: j.title,
        description: j.description,
        jobNumber: j.jobNumber,
        status: j.status,
        startAt: j.startAt.toISOString(),
        createdAt: j.createdAt.toISOString(),
        assignedStaff: j.assignedTo
          ? {
              id: j.assignedTo.id,
              name: j.assignedTo.fullName,
            }
          : null,
        customer: j.site?.$.customer
          ? {
              id: j.site.$.customer.id,
              name: j.site.$.customer.$.name,
            }
          : null,
        site: j.site
          ? {
              id: j.site.id,
              address: j.site.$.location,
              title: j.site.$.title,
            }
          : null,
      })),
      pagination: getPaginationResponse(jobs, total, query),
    };
  }

  @Get('summary')
  @Require('admin')
  @ValidateResponse(AdminGetJobSummaryResponseDto)
  async getJobSummary(
    @Ctx('user') ctx: UserRequestContext,
    @Query() query: AdminGetJobSummaryQueryDto,
  ): Promise<AdminGetJobSummaryResponseDto> {
    const summary = await this.jobService.summary(ctx, query);

    return {
      message: SUCCESS.EntityFetched('Job Summary'),
      data: summary.map((s) => ({
        status: s.status,
        count: Number(s.count),
      })),
    };
  }

  @Patch('checklistSow/:id')
  @Require('admin')
  @UseInterceptors(FilesInterceptor('attachments'))
  @ValidateResponse(MessageResponseWithIdDataDto)
  async updateChecklistSow(
    @Ctx('user') ctx: UserRequestContext,
    @Body() body: UpdateChecklistSowRequestDto,
    @Param() param: IdDto,
    @UploadedFiles() files: Express.Multer.File[],
  ): Promise<MessageResponseWithIdDataDto> {
    if (files && files.length > 0) {
      body.attachments = files;
    }
    await this.jobService.updateChecklist(ctx, param.id, ctx.data.userId, body);
    return {
      message: SUCCESS.EntityUpdated('Checklist Sow'),
      data: { id: param.id },
    };
  }

  @Patch('/:jobId/:staffId')
  @Require('admin', 'manager')
  @ValidateResponse(MessageResponseWithIdDataDto)
  @Transaction()
  async assignStaffToJob(
    @Ctx('user') ctx: UserRequestContext,
    @Param() params: AssignJobParamsDto,
  ): Promise<MessageResponseWithIdDataDto> {
    const job = await this.jobService.assignJob(
      ctx,
      ctx.data.userId,
      params.jobId,
      params.staffId,
    );
    return {
      message: SUCCESS.EntityUpdated('Job Assignment'),
      data: { id: job.id },
    };
  }

  @Get(':id')
  @Require('admin', 'manager')
  @ValidateResponse(GetJobResponseDto)
  async job(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: IdDto,
  ): Promise<GetJobResponseDto> {
    const job = await this.jobService.findOne(ctx, ctx.data.userId, param.id);

    return {
      message: SUCCESS.EntityFetched('Job'),
      data: {
        id: job.id,
        title: job.title,
        description: job.description,
        jobNumber: job.jobNumber,
        status: job.status,
        startAt: job.startAt.toISOString(),
        createdAt: job.createdAt.toISOString(),
        assignedStaff: job.assignedTo
          ? {
              id: job.assignedTo.id,
              name: job.assignedTo.fullName,
            }
          : null,
        site: job.site
          ? {
              id: job.site.id,
              address: job.site.$.location,
              title: job.site.$.title,
            }
          : null,
        checklists: job.checklists.getItems().map((c) => ({
          id: c.id,
          name: c.scopeOfWork.title,
          status: c.status,
          remarks: c.remarks,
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
  @Require('admin', 'manager')
  @ValidateResponse(MessageResponseWithIdDataDto)
  async createJob(
    @Ctx('user') ctx: UserRequestContext,
    @Body() body: CreateJobRequestDto,
  ): Promise<MessageResponseWithIdDataDto> {
    const job = await this.jobService.create(ctx, ctx.data.userId, body);
    return {
      message: SUCCESS.EntityCreated('Job'),
      data: { id: job.id },
    };
  }

  @Patch(':id')
  @Require('admin')
  @Transaction()
  @ValidateResponse(MessageResponseWithIdDataDto)
  async update(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: IdDto,
    @Body() body: UpdateJobRequestDto,
  ) {
    await this.jobService.update(ctx, param.id, body);
    return {
      message: SUCCESS.EntityUpdated('Job'),
      data: { id: param.id },
    };
  }

  @Delete('/:id')
  @Require('admin')
  @Transaction()
  @ValidateResponse(MessageResponseWithIdDataDto)
  async delete(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: IdDto,
  ): Promise<MessageResponseWithIdDataDto> {
    await this.jobService.delete(ctx, param.id);

    return {
      message: SUCCESS.EntityDeleted('Job'),
      data: { id: param.id },
    };
  }
}
