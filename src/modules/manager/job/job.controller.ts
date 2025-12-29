import { SUCCESS } from '@/common/constants/successResponse';
import { ValidateResponse } from '@/common/decorators';
import { ControllerManager } from '@/common/decorators/controller.decorator';
import { Ctx, CustomerRequestContext } from '@/common/decorators/ctx.decorator';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { Throws } from '@/common/decorators/throws.decorator';
import { IdDto } from '@/common/dto/idName.dto';
import {
  NotAuthorizedException,
  ValidationException,
} from '@/common/error/common.errors';
import { getPaginationResponse } from '@/common/utils/pagination.util';
import {
  ListJobResponseDto,
  GetJobResponseDto,
  ListJobQueryDto,
} from '@/modules/admin/job/job.dto';
import { Get, Param, Query } from '@nestjs/common';
import { ManagerJobService } from './job.service';
import { ManagerGenerateQrTokenResponseDto } from './job.dto';

@ControllerManager('job')
export class ManagerJobController {
  constructor(private readonly jobService: ManagerJobService) {}

  @Get('')
  @Require('customer')
  @ValidateResponse(ListJobResponseDto)
  @Throws(NotAuthorizedException, ValidationException)
  async jobs(
    @Ctx('customer') ctx: CustomerRequestContext,
    @Query() query: ListJobQueryDto,
  ): Promise<ListJobResponseDto> {
    const [jobs, total] = await this.jobService.findMany(
      ctx.data.customerId,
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
        customer: j.site?.$.customer
          ? {
              id: j.site.$.customer.id,
              name: j.site.$.customer.$.name,
            }
          : null,
        assignedStaff: j.assignedTo
          ? {
              id: j.assignedTo.id,
              name: j.assignedTo.fullName,
            }
          : null,
        site: j.site
          ? {
              id: j.site.id,
              address: j.site.unwrap().location,
              title: j.site.unwrap().title,
            }
          : null,
      })),
      pagination: getPaginationResponse(jobs, total, query),
    };
  }

  @Get('qr/generate')
  @Require('customer')
  @ValidateResponse(ManagerGenerateQrTokenResponseDto)
  @Throws(NotAuthorizedException, ValidationException)
  generateQr(
    @Ctx('customer') ctx: CustomerRequestContext,
  ): ManagerGenerateQrTokenResponseDto {
    const token = this.jobService.generateQrToken(ctx.data.customerId);

    return {
      message: SUCCESS.EntityFetched('Qr code'),
      data: {
        token,
      },
    };
  }

  @Get('/:id')
  @Require('customer')
  @ValidateResponse(GetJobResponseDto)
  @Throws(NotAuthorizedException, ValidationException)
  async job(
    @Ctx('customer') ctx: CustomerRequestContext,
    @Param() param: IdDto,
  ): Promise<GetJobResponseDto> {
    const job = await this.jobService.findOne(param.id, ctx.data.customerId);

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
              address: job.site.unwrap().location,
              title: job.site.unwrap().title,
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
}
