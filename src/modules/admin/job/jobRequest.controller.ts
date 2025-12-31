import { ControllerAdmin } from '@/common/decorators/controller.decorator';
import { AdminJobRequestService } from './jobRequest.service';
import { Ctx, UserRequestContext } from '@/common/decorators/ctx.decorator';
import { Body, Get, Param, Post, Query } from '@nestjs/common';
import {
  JobRequestDto,
  AdminListJobRequestQueryDto,
  AdminListJobRequestResponseDto,
  AdminGetJobRequestResponseDto,
} from './job.dto';
import { SUCCESS } from '@/common/constants/successResponse';
import { getPaginationResponse } from '@/common/utils/pagination.util';
import { ValidateResponse } from '@/common/decorators';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { Throws } from '@/common/decorators/throws.decorator';
import { NotAuthorizedException } from '@/common/error/common.errors';
import { MessageResponseDto } from '@/common/dto/response.dto';
import { IdDto } from '@/common/dto/idName.dto';

@ControllerAdmin('job-request')
export class AdminJobRequestController {
  constructor(private readonly jobRequestService: AdminJobRequestService) {}

  @Get('')
  @Require('admin')
  @ValidateResponse(AdminListJobRequestResponseDto)
  @Throws(NotAuthorizedException)
  async jobRequests(
    @Ctx('user') ctx: UserRequestContext,
    @Query() query: AdminListJobRequestQueryDto,
  ): Promise<AdminListJobRequestResponseDto> {
    const [jobRequests, count] = await this.jobRequestService.findMany(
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
        requestedBy: {
          id: j.requestedBy.id,
          name: j.requestedBy.unwrap().fullName,
        },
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

  @Get('/:id')
  @Require('admin')
  @ValidateResponse(AdminGetJobRequestResponseDto)
  @Throws(NotAuthorizedException)
  async jobRequest(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: IdDto,
  ): Promise<AdminGetJobRequestResponseDto> {
    const jobRequest = await this.jobRequestService.findOne(ctx, param.id);

    return {
      message: SUCCESS.EntityFetched('Job Requests'),
      data: {
        id: jobRequest.id,
        title: jobRequest.title,
        description: jobRequest.description,
        isApproved: jobRequest.isApproved,
        startAt: jobRequest.startAt,
        site: {
          id: jobRequest.site.id,
          title: jobRequest.site.unwrap().title,
          location: {
            address: jobRequest.site.unwrap().location.address,
            latitude: jobRequest.site.unwrap().location.latitude,
            longitude: jobRequest.site.unwrap().location.longitude,
            placeId: jobRequest.site.unwrap().location.placeId,
            postcode: jobRequest.site.unwrap().location.postcode,
            tolerableRadius: jobRequest.site.unwrap().location.tolerableRadius,
          },
        },
        requestedBy: {
          id: jobRequest.requestedBy.id,
          name: jobRequest.requestedBy.unwrap().fullName,
        },
        customer: {
          id: jobRequest.requestedBy.unwrap().customer.id,
          name: jobRequest.requestedBy.unwrap().customer.unwrap().name,
        },
      },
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
