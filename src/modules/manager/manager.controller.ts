import {
  Ctx,
  CustomerRequestContext,
  UserRequestContext,
} from '@/common/decorators/ctx.decorator';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { Throws } from '@/common/decorators/throws.decorator';
import { NotAuthorizedException } from '@/common/error/common.errors';
import { Get, Query } from '@nestjs/common';
import { ManagerService } from './manager.service';
import { ControllerManager } from '@/common/decorators/controller.decorator';
import { JobStatus } from '@/entities/types';
import { SUCCESS } from '@/common/constants/successResponse';
import { ValidateResponse } from '@/common/decorators';
import {
  DashboardSummaryResponseDto,
  ListManagerSitesQueryDto,
  ManagerListSiteResponseDto,
} from './dto/manager.dto';
import { getPaginationResponse } from '@/common/utils/pagination.util';

@ControllerManager('')
export class ManagerController {
  constructor(private readonly managerService: ManagerService) {}

  @Get('summary')
  @Require('customer')
  @Throws(NotAuthorizedException)
  @ValidateResponse(DashboardSummaryResponseDto)
  async getSummary(
    @Ctx('customer') ctx: CustomerRequestContext,
  ): Promise<DashboardSummaryResponseDto> {
    const summary = await this.managerService.getSummary(ctx.data.customerId);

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
  @Require('customer')
  @Throws(NotAuthorizedException)
  @ValidateResponse(ManagerListSiteResponseDto)
  async getSiteSummary(
    @Ctx('user') ctx: UserRequestContext,
    @Query() query: ListManagerSitesQueryDto,
  ): Promise<ManagerListSiteResponseDto> {
    const [sites, total] = await this.managerService.findManySites(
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
