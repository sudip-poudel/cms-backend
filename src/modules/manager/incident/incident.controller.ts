import { SUCCESS } from '@/common/constants/successResponse';
import { ValidateResponse } from '@/common/decorators';
import { ControllerManager } from '@/common/decorators/controller.decorator';
import { Ctx, UserRequestContext } from '@/common/decorators/ctx.decorator';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { Throws } from '@/common/decorators/throws.decorator';
import {
  NotAuthorizedException,
  ValidationException,
} from '@/common/error/common.errors';
import { getPaginationResponse } from '@/common/utils/pagination.util';
import { Get, Param, Query } from '@nestjs/common';
import {
  GetIncidentResponseDto,
  ManagerListIncidentQueryDto,
  ManagerListIncidentResponseDto,
} from './incident.dto';
import { ManagerIncidentService } from './incident.service';
import { IdDto } from '@/common/dto/idName.dto';

@ControllerManager('incident')
export class ManagerIncidentConroller {
  constructor(private readonly incidentService: ManagerIncidentService) {}

  @Get('')
  @Require('customer')
  @ValidateResponse(ManagerListIncidentResponseDto)
  @Throws(NotAuthorizedException, ValidationException)
  async incidents(
    @Ctx('customer') ctx: UserRequestContext,
    @Query() query: ManagerListIncidentQueryDto,
  ): Promise<ManagerListIncidentResponseDto> {
    const [incidents, total] = await this.incidentService.findMany(
      ctx,
      ctx.data.userId,
      query,
    );
    return {
      message: SUCCESS.EntityFetched('Incident Reports'),
      data: incidents.map((c) => ({
        id: c.id,
        title: c.title,
        site: {
          id: c.site.id,
          title: c.site.$.title,
          address: c.site.$.location.address,
        },
        status: c.status,
        type: c.type,
        priority: c.priority,
        description: c.description,
        reportedBy: c.reportedBy
          ? {
              id: c.reportedBy.id,
              name: c.reportedBy.$.fullName,
            }
          : null,
        createdAt: c.createdAt,
      })),
      pagination: getPaginationResponse(incidents, total, query),
    };
  }

  @Get('/:id')
  @Require('customer')
  @ValidateResponse(GetIncidentResponseDto)
  @Throws(NotAuthorizedException, ValidationException)
  async incident(
    @Ctx('customer') ctx: UserRequestContext,
    @Param() param: IdDto,
  ): Promise<GetIncidentResponseDto> {
    const incident = await this.incidentService.findOne(
      ctx,
      param.id,
      ctx.data.userId,
    );

    return {
      message: SUCCESS.EntityFetched('Incident Report'),
      data: {
        id: incident.id,
        title: incident.title,
        description: incident.description,
        type: incident.type,
        priority: incident.priority,
        status: incident.status,
        reportedBy: incident.reportedBy
          ? {
              id: incident.reportedBy.id,
              name: incident.reportedBy.$.fullName,
            }
          : null,
        site: {
          id: incident.site.id,
          title: incident.site.$.title,
          address: incident.site.$.location.address,
        },
        createdAt: incident.createdAt,
      },
    };
  }
}
