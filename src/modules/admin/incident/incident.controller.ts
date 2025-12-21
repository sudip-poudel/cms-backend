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
import { Delete, Get, Param, Query } from '@nestjs/common';
import {
  GetIncidentResponseDto,
  AdminListIncidentQueryDto,
  AdminListIncidentResponseDto,
} from './incident.dto';
import { AdminIncidentService } from './incident.service';
import { IdDto } from '@/common/dto/idName.dto';
import { MessageResponseDto } from '@/common/dto/response.dto';

@ControllerManager('incident')
export class AdminIncidentConroller {
  constructor(private readonly incidentService: AdminIncidentService) {}

  @Get('')
  @Require('admin')
  @ValidateResponse(AdminListIncidentResponseDto)
  @Throws(NotAuthorizedException, ValidationException)
  async incidents(
    @Ctx('user') ctx: UserRequestContext,
    @Query() query: AdminListIncidentQueryDto,
  ): Promise<AdminListIncidentResponseDto> {
    const [incidents, total] = await this.incidentService.findMany(ctx, query);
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
  @Require('admin')
  @ValidateResponse(GetIncidentResponseDto)
  @Throws(NotAuthorizedException, ValidationException)
  async incident(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: IdDto,
  ): Promise<GetIncidentResponseDto> {
    const incident = await this.incidentService.findOne(ctx, param.id);

    return {
      message: SUCCESS.EntityFetched('Incident Report'),
      data: {
        id: incident.id,
        title: incident.title,
        description: incident.description,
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

  @Delete('/:id')
  @Require('admin')
  @ValidateResponse(MessageResponseDto)
  @Throws(NotAuthorizedException, ValidationException)
  async deleteIncident(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: IdDto,
  ): Promise<MessageResponseDto> {
    await this.incidentService.delete(ctx, param.id);

    return {
      message: SUCCESS.EntityDeleted('Incident Report'),
    };
  }
}
