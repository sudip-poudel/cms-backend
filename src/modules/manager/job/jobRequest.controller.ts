import { ControllerManager } from '@/common/decorators/controller.decorator';
import { JobRequestService } from './jobRequest.service';
import { Ctx, CustomerRequestContext } from '@/common/decorators/ctx.decorator';
import { Body, Get, Post, Query } from '@nestjs/common';
import {
  JobRequestDto,
  ManagerListJobRequestQueryDto,
  ManagerListJobRequestResponseDto,
} from './job.dto';
import { SUCCESS } from '@/common/constants/successResponse';
import { getPaginationResponse } from '@/common/utils/pagination.util';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { ValidateResponse } from '@/common/decorators';
import { MessageResponseDto } from '@/common/dto/response.dto';
import { Throws } from '@/common/decorators/throws.decorator';
import { NotAuthorizedException } from '@/common/error/common.errors';

@ControllerManager('job')
export class ManagerJobRequestController {
  constructor(private readonly jobRequestService: JobRequestService) {}

  @Get('request')
  @Require('customer')
  @ValidateResponse(ManagerListJobRequestResponseDto)
  @Throws(NotAuthorizedException)
  async jobRequests(
    @Ctx('customer') ctx: CustomerRequestContext,
    @Query() query: ManagerListJobRequestQueryDto,
  ): Promise<ManagerListJobRequestResponseDto> {
    const [jobRequests, count] = await this.jobRequestService.jobRequests(
      ctx,
      ctx.data.userId,
      query,
    );

    return {
      message: SUCCESS.EntityFetched('Job Requests'),
      data: jobRequests.map((j) => ({
        id: j.id,
        title: j.title,
        description: j.description,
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

  @Post('request')
  @Require('customer')
  @ValidateResponse(MessageResponseDto)
  async requestJob(
    @Ctx('customer') ctx: CustomerRequestContext,
    @Body() data: JobRequestDto,
  ): Promise<MessageResponseDto> {
    await this.jobRequestService.requestJob(ctx, ctx.data.userId, data);
    return {
      message: SUCCESS.EntityCreated('Job Request'),
    };
  }
}
