import { ControllerAdmin } from '@/common/decorators/controller.decorator';
import { AdminJobRequestService } from './jobRequest.service';
import { Ctx, UserRequestContext } from '@/common/decorators/ctx.decorator';
import { Body, Get, Post, Query } from '@nestjs/common';
import {
  JobRequestDto,
  AdminListJobRequestQueryDto,
  AdminListJobRequestResponseDto,
} from './job.dto';
import { SUCCESS } from '@/common/constants/successResponse';
import { getPaginationResponse } from '@/common/utils/pagination.util';
import { ValidateResponse } from '@/common/decorators';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { Throws } from '@/common/decorators/throws.decorator';
import { NotAuthorizedException } from '@/common/error/common.errors';
import { ManagerListJobRequestResponseDto } from '@/modules/manager/job/job.dto';
import { MessageResponseDto } from '@/common/dto/response.dto';

@ControllerAdmin('job-request')
export class AdminJobRequestController {
  constructor(private readonly jobRequestService: AdminJobRequestService) {}

  @Get('')
  @Require('admin')
  @ValidateResponse(ManagerListJobRequestResponseDto)
  @Throws(NotAuthorizedException)
  async jobRequests(
    @Ctx('user') ctx: UserRequestContext,
    @Query() query: AdminListJobRequestQueryDto,
  ): Promise<AdminListJobRequestResponseDto> {
    const [jobRequests, count] = await this.jobRequestService.jobRequests(
      ctx,
      query,
    );

    return {
      message: SUCCESS.EntityFetched('Job Requests'),
      data: jobRequests.map((j) => ({
        id: j.id,
        title: j.title,
        description: j.description,
        isApproved: j.isApproved,
        startAt: j.startAt,
        site: {
          id: j.site.id,
          title: j.site.unwrap().title,
          location: {
            address: j.site.unwrap().location.address,
            latitude: j.site.unwrap().location.latitude,
            longitude: j.site.unwrap().location.longitude,
            placeId: j.site.unwrap().location.placeId,
            postcode: j.site.unwrap().location.postcode,
            tolerableRadius: j.site.unwrap().location.tolerableRadius,
          },
        },
      })),
      pagination: getPaginationResponse(jobRequests, count, query),
    };
  }

  @Post('')
  @Require('admin')
  @ValidateResponse(MessageResponseDto)
  async requestJob(
    @Ctx('customer') ctx: UserRequestContext,
    @Body() data: JobRequestDto,
  ): Promise<{ message: string }> {
    await this.jobRequestService.requestJob(ctx, ctx.data.userId, data);
    return {
      message: SUCCESS.EntityCreated('Job Request'),
    };
  }
}
