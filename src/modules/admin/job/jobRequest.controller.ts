import { ControllerManager } from '@/common/decorators/controller.decorator';
import { JobRequestService } from './jobRequest.service';
import { Ctx, UserRequestContext } from '@/common/decorators/ctx.decorator';
import { Body, Query } from '@nestjs/common';
import {
  JobRequestDto,
  AdminListJobRequestQueryDto,
  AdminListJobRequestResponseDto,
} from './job.dto';
import { SUCCESS } from '@/common/constants/successResponse';
import { getPaginationResponse } from '@/common/utils/pagination.util';

@ControllerManager('')
export class ManagerJobRequestController {
  constructor(private readonly jobRequestService: JobRequestService) {}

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
