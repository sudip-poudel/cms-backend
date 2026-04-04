import { SUCCESS } from '@/common/constants/successResponse';
import { ValidateResponse } from '@/common/decorators';
import { ControllerAdmin } from '@/common/decorators/controller.decorator';
import { Ctx, UserRequestContext } from '@/common/decorators/ctx.decorator';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { Throws } from '@/common/decorators/throws.decorator';
import {
  NotAuthorizedException,
  ValidationException,
} from '@/common/error/common.errors';
import { getPaginationResponse } from '@/common/utils/pagination.util';
import { Get, Query } from '@nestjs/common';
import { ListActivityQueryDto, ListActivityResponseDto } from './activity.dto';
import { AdminActivityService } from './activity.service';

@ControllerAdmin('activity')
export class AdminActivityController {
  constructor(private readonly activityService: AdminActivityService) {}

  @Get('')
  @Require('admin', 'manager')
  @ValidateResponse(ListActivityResponseDto)
  @Throws(NotAuthorizedException, ValidationException)
  async activities(
    @Ctx('user') ctx: UserRequestContext,
    @Query() query: ListActivityQueryDto,
  ): Promise<ListActivityResponseDto> {
    const [activities, total] = await this.activityService.findMany(
      ctx,
      ctx.data.userId,
      query,
    );

    return {
      message: SUCCESS.EntityFetched('Activities'),
      data: activities.map((a) => ({
        id: a.id,
        title: a.title,
        type: a.type,
        description: a.description,
        diff: a.diff,
        user: a.user
          ? {
              id: a.user.id,
              name: a.user.$.fullName,
            }
          : null,
        customer: a.customer
          ? {
              id: a.customer.id,
              name: a.customer.$.name,
            }
          : null,
        createdAt: a.createdAt,
      })),
      pagination: getPaginationResponse(activities, total, query),
    };
  }
}
