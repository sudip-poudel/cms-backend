import {
  Ctx,
  CustomerRequestContext,
  UserRequestContext,
} from '@/common/decorators/ctx.decorator';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { Throws } from '@/common/decorators/throws.decorator';
import { NotAuthorizedException } from '@/common/error/common.errors';
import { Get } from '@nestjs/common';
import { ManagerService } from './manager.service';
import { ControllerManager } from '@/common/decorators/controller.decorator';
import { JobStatus } from '@/entities/types';
import { SUCCESS } from '@/common/constants/successResponse';
import { ValidateResponse } from '@/common/decorators';
import { DashboardSummaryResponseDto } from './dto/manager.dto';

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
}
