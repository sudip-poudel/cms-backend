import {
  Body,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { StaffJobService } from './job.service';
import { Require } from '@/common/decorators/requiredRole.decorator';
import {
  GetJobResponseDto,
  ListJobQueryDto,
  ListJobResponseDto,
  StartJobRequestDto,
} from './job.dto';
import { SUCCESS } from '@/common/constants/successResponse';
import { getPaginationResponse } from '@/common/utils/pagination.util';
import { IdDto } from '@/common/dto/idName.dto';
import { ValidateResponse } from '@/common/decorators';
import { MessageResponseWithIdDataDto } from '@/common/dto/response.dto';
import { Ctx, UserRequestContext } from '@/common/decorators/ctx.decorator';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ControllerStaff } from '@/common/decorators/controller.decorator';
import { UpdateChecklistSowRequestDto } from '@/modules/admin/user/dto/user.dto';

@ControllerStaff('job')
export class StaffJobController {
  constructor(private readonly jobService: StaffJobService) {}

  @Get('')
  @Require('staff')
  @ValidateResponse(ListJobResponseDto)
  async jobs(
    @Ctx('user') ctx: UserRequestContext,
    @Query() query: ListJobQueryDto,
  ): Promise<ListJobResponseDto> {
    const [jobs, total] = await this.jobService.findMany(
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
        site: j.site
          ? {
              id: j.site.id,
              address: j.site.location.lineOne,
              city: j.site.location.city,
              customer: j.site.customer
                ? {
                    id: j.site.customer.id,
                    name: j.site.customer.name,
                  }
                : null,
            }
          : null,
      })),
      pagination: getPaginationResponse(jobs, total, query),
    };
  }

  @Patch('checklistSow/:id')
  @Require('staff')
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
    await this.jobService.updateChecklist(param.id, ctx.data.userId, body);
    return {
      message: SUCCESS.EntityUpdated('Checklist Sow'),
      data: { id: param.id },
    };
  }

  @Get(':id')
  @Require('staff')
  @ValidateResponse(GetJobResponseDto)
  async job(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: IdDto,
  ): Promise<GetJobResponseDto> {
    const job = await this.jobService.findOne(param.id, ctx.data.userId);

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
              address: job.site.location.lineOne,
              city: job.site.location.city,
              customer: job.site.customer
                ? {
                    id: job.site.customer.id,
                    name: job.site.customer.name,
                  }
                : null,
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

  @Post('start')
  @Require('staff')
  @ValidateResponse(MessageResponseWithIdDataDto)
  async startJob(
    @Ctx('user') ctx: UserRequestContext,
    @Body() body: StartJobRequestDto,
  ): Promise<MessageResponseWithIdDataDto> {
    await this.jobService.startJob(ctx.data.userId, body);
    return {
      message: SUCCESS.EntityUpdated('Job Started'),
      data: { id: body.jobId },
    };
  }

  @Post('complete/:id')
  @Require('staff')
  @ValidateResponse(MessageResponseWithIdDataDto)
  async completeJob(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: IdDto,
  ): Promise<MessageResponseWithIdDataDto> {
    await this.jobService.completeJob(ctx.data.userId, param.id);
    return {
      message: SUCCESS.EntityUpdated('Job Completed'),
      data: { id: param.id },
    };
  }
}
