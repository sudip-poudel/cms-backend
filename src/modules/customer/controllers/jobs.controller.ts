import { Controller, Get, Param, Query } from '@nestjs/common';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { SUCCESS } from '@/common/constants/successResponse';
import { getPaginationResponse } from '@/common/utils/pagination.util';
import { IdDto } from '@/common/dto/idName.dto';
import { ValidateResponse } from '@/common/decorators';
import { Ctx, CustomerRequestContext } from '@/common/decorators/ctx.decorator';
import {
  ListJobResponseDto,
  GetJobResponseDto,
  ListCustomertJobQuery,
} from '@/modules/job/job.dto';
import { CustomerJobService } from '../services/jobs.service';

@Controller('customers/job')
export class CustomerJobController {
  constructor(private readonly jobService: CustomerJobService) {}

  /**
   * Get list of jobs
   */
  @Get('')
  @Require('customer')
  @ValidateResponse(ListJobResponseDto)
  async jobs(
    @Ctx('customer') ctx: CustomerRequestContext,
    @Query() query: ListCustomertJobQuery,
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
        assignedStaff: j.assignedTo
          ? {
              id: j.assignedTo.id,
              name: j.assignedTo.fullName,
            }
          : null,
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

  /**
   * Get a job by ID
   */
  @Get(':id')
  @Require('customer')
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
        status: job.status,
        assignedStaff: job.assignedTo
          ? {
              id: job.assignedTo.id,
              name: job.assignedTo.fullName,
            }
          : null,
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
