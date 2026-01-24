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
  StaffUpdateJobStatusRequestDto,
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
import { LocationDto } from '@/common/dto/location.dto';

@ControllerStaff('job')
export class StaffJobController {
  constructor(private readonly jobService: StaffJobService) {}

  @Get('')
  @Require('cleaner')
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
              title: j.site.$.title,
              address: new LocationDto(j.site.$.location),
              customer: j.site.$.customer
                ? {
                    id: j.site.$.customer.id,
                    name: j.site.$.customer.unwrap().name,
                  }
                : null,
            }
          : null,
      })),
      pagination: getPaginationResponse(jobs, total, query),
    };
  }

  @Patch('checklistSow/:id')
  @Require('cleaner')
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
  @Require('cleaner')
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
              address: job.site.$.location,
              title: job.site.$.title,
              customer: job.site.$.customer
                ? {
                    id: job.site.$.customer.id,
                    name: job.site.$.customer.unwrap().name,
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
  @Require('cleaner')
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

  @Patch(':id')
  @Require('cleaner')
  @ValidateResponse(MessageResponseWithIdDataDto)
  async updateJob(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: IdDto,
    @Body() body: StaffUpdateJobStatusRequestDto,
  ): Promise<MessageResponseWithIdDataDto> {
    await this.jobService.updateJobStatus(ctx.data.userId, param.id, body);
    return {
      message: SUCCESS.EntityUpdated('Job'),
      data: { id: param.id },
    };
  }
}
