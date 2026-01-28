import { SUCCESS } from '@/common/constants/successResponse';
import { ValidateResponse } from '@/common/decorators';
import { ControllerStaff } from '@/common/decorators/controller.decorator';
import { Ctx, UserRequestContext } from '@/common/decorators/ctx.decorator';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { Throws } from '@/common/decorators/throws.decorator';
import {
  NotAuthorizedException,
  ValidationException,
} from '@/common/error/common.errors';
import { getPaginationResponse } from '@/common/utils/pagination.util';
import { Get, Param, Query, Body, Post } from '@nestjs/common';
import {
  StaffCreateIncidentReportRequestDTO,
  StaffGetIncidentResponseDto,
  ListIncidentQueryDto,
  StaffListIncidentResponseDto,
} from './incident.dto';
import { StaffIncidentService } from './incident.service';
import { IdDto } from '@/common/dto/idName.dto';
import { MessageResponseWithIdDataDto } from '@/common/dto/response.dto';

@ControllerStaff('incident')
export class StaffIncidentConroller {
  constructor(private readonly incidentService: StaffIncidentService) {}

  @Get('')
  @Require('cleaner')
  @ValidateResponse(StaffListIncidentResponseDto)
  @Throws(NotAuthorizedException, ValidationException)
  async incidents(
    @Ctx('user') ctx: UserRequestContext,
    @Query() query: ListIncidentQueryDto,
  ): Promise<StaffListIncidentResponseDto> {
    const [incidents, total] = await this.incidentService.findMany(
      ctx,
      ctx.data.userId,
      query,
    );
    return {
      message: SUCCESS.EntityFetched('Incidents'),
      data: incidents.map((c) => ({
        id: c.id,
        title: c.title,
        description: c.description,
        site: {
          id: c.site.id,
          title: c.site.$.title,
          address: c.site.$.location.address,
        },
        type: c.type,
        priority: c.priority,
        status: c.status,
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
  @Require('cleaner')
  @ValidateResponse(StaffGetIncidentResponseDto)
  @Throws(NotAuthorizedException, ValidationException)
  async incident(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: IdDto,
  ): Promise<StaffGetIncidentResponseDto> {
    const incident = await this.incidentService.findOne(
      ctx,
      param.id,
      ctx.data.userId,
    );

    return {
      message: SUCCESS.EntityFetched('Incident'),
      data: {
        id: incident.id,
        title: incident.title,
        description: incident.description,
        status: incident.status,
        type: incident.type,
        priority: incident.priority,
        site: {
          id: incident.site.id,
          title: incident.site.$.title,
          address: incident.site.$.location.address,
        },
        reportedBy: incident.reportedBy
          ? {
              id: incident.reportedBy.id,
              name: incident.reportedBy.$.fullName,
            }
          : null,
        createdAt: incident.createdAt,
      },
    };
  }

  @Post('')
  @Require('cleaner')
  @ValidateResponse(MessageResponseWithIdDataDto)
  @Throws(NotAuthorizedException, ValidationException)
  async create(
    @Ctx('user') ctx: UserRequestContext,
    @Body() body: StaffCreateIncidentReportRequestDTO,
  ): Promise<MessageResponseWithIdDataDto> {
    const incident = await this.incidentService.create(
      ctx,
      ctx.data.userId,
      body,
    );

    return {
      message: SUCCESS.EntityCreated('Incident'),
      data: { id: incident.id },
    };
  }
}
