import { ControllerStaff } from '@/common/decorators/controller.decorator';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { Throws } from '@/common/decorators/throws.decorator';
import { NotAuthorizedException } from '@/common/error/common.errors';
import { Get, Query } from '@nestjs/common';
import { StaffService } from './staff.service';
import { Ctx, UserRequestContext } from '@/common/decorators/ctx.decorator';
import { SUCCESS } from '@/common/constants/successResponse';
import { JobStatus } from '@/entities/types';
import { DashboardSummaryResponseDto } from '../customer_manager/dto/manager.dto';
import { ValidateResponse } from '@/common/decorators';
import { getPaginationResponse } from '@/common/utils/pagination.util';
import { ListStaffSitesQueryDto, StaffListSiteResponseDto } from './staff.dto';

@ControllerStaff('')
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @Get('summary')
  @Require('cleaner')
  @Throws(NotAuthorizedException)
  @ValidateResponse(DashboardSummaryResponseDto)
  async getSummary(
    @Ctx('user') ctx: UserRequestContext,
  ): Promise<DashboardSummaryResponseDto> {
    const summary = await this.staffService.getSummary(ctx.data.userId);

    return {
      message: SUCCESS.EntityFetched('Summary'),
      data: {
        pending:
          +summary?.find((s) => s.status === JobStatus.IN_PROGRESS)?.count || 0,
        completed:
          +summary?.find((s) => s.status === JobStatus.COMPLETED)?.count || 0,
        upcomming:
          +summary?.find((s) => s.status === JobStatus.SCHEDULED)?.count || 0,
        cancelled:
          +summary?.find((s) => s.status === JobStatus.CANCELLED)?.count || 0,
      },
    };
  }

  @Get('site')
  @Require('cleaner')
  @Throws(NotAuthorizedException)
  @ValidateResponse(StaffListSiteResponseDto)
  async getSiteSummary(
    @Ctx('user') ctx: UserRequestContext,
    @Query() query: ListStaffSitesQueryDto,
  ): Promise<StaffListSiteResponseDto> {
    const [sites, total] = await this.staffService.findManySites(
      ctx,
      ctx.data.userId,
    );

    return {
      message: SUCCESS.EntityFetched('Site'),
      data: sites.map((s) => ({
        id: s.site.id,
        title: s.site.title,
        customer: s.site.customer
          ? {
              id: s.site.customer.id,
              name: s.site.customer.unwrap().name,
            }
          : null,
        description: s.site.description,
        location: {
          address: s.site.location.address,
          latitude: s.site.location.latitude,
          longitude: s.site.location.longitude,
          postcode: s.site.location.postcode,
          tolerableRadius: s.site.location.tolerableRadius,
          placeId: s.site.location.placeId,
        },
      })),
      pagination: getPaginationResponse(sites, total, query),
    };
  }
}
