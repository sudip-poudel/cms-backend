import { ControllerStaff } from '@/common/decorators/controller.decorator';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { Throws } from '@/common/decorators/throws.decorator';
import { NotAuthorizedException } from '@/common/error/common.errors';
import { Get } from '@nestjs/common';
import { StaffService } from './staff.service';
import { Ctx, UserRequestContext } from '@/common/decorators/ctx.decorator';
import { SUCCESS } from '@/common/constants/successResponse';
import { JobStatus } from '@/entities/types';
import { DashboardSummaryResponseDto } from '../manager/dto/manager.dto';
import { ValidateResponse } from '@/common/decorators';

@ControllerStaff('')
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @Get('summary')
  @Require('staff')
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
}
