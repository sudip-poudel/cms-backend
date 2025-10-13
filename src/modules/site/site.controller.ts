import { Body, Controller, Get, Patch, Post, Query } from '@nestjs/common';
import { SiteService } from './site.service';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { PermissionAction, PermissionResource } from '@/types/permission';
import { Ctx, UserRequestContext } from '@/common/decorators/ctx.decorator';
import {
  CreateSiteRequestDto,
  GetSiteResponseDto,
  ListSiteQueryDto,
  ListSiteResponseDto,
  UpdateSiteRequestDto,
} from './site.dto';
import { MessageResponseWithIdDataDto } from '@/common/dto/response.dto';
import { SUCCESS } from '@/common/constants/successResponse';
import { getPaginationResponse } from '@/common/utils/pagination.util';
import { ValidateResponse } from '@/common/decorators';

@Controller('site')
export class SiteController {
  constructor(private readonly siteService: SiteService) {}

  @Get('')
  @Require('admin')
  @ValidateResponse(ListSiteResponseDto)
  async sites(@Query() query: ListSiteQueryDto): Promise<ListSiteResponseDto> {
    const [data, total] = await this.siteService.findMany(query);

    return {
      message: SUCCESS.EntityFetched('Site'),
      data: data.map((site) => ({
        id: site.id,
        title: site.title,
        description: site.description,
        location: {
          id: site.location.id,
          city: site.location.city,
          state: site.location.state,
          lineOne: site.location.lineOne,
        },
        customer: { id: site.customer.id, name: site.customer.name },
        createdBy: site.createdBy
          ? { id: site.createdBy.id, name: site.createdBy.fullName }
          : null,
      })),
      pagination: getPaginationResponse(data, total, query),
    };
  }

  @Get('/:id')
  @Require('admin')
  @ValidateResponse(GetSiteResponseDto)
  async site(@Query('id') id: string): Promise<GetSiteResponseDto> {
    const site = await this.siteService.findOne(id);

    return {
      message: SUCCESS.EntityFetched('Site'),
      data: {
        id: site.id,
        customer: {
          id: site.customer.id,
          name: site.customer.name,
        },
        description: site.description,
        location: {
          id: site.location.id,
          lineOne: site.location.lineOne,
          lineTwo: site.location.lineTwo,
          city: site.location.city,
          state: site.location.state,
          postcode: site.location.postcode,
          placeId: site.location.placeId,
          latitude: site.location.latitude,
          longitude: site.location.longitude,
        },
        createdBy: site.createdBy
          ? { id: site.createdBy.id, name: site.createdBy.fullName }
          : null,
        title: site.title,
      },
    };
  }

  @Post('')
  @Require('admin')
  @ValidateResponse(MessageResponseWithIdDataDto)
  async create(
    @Ctx('user') ctx: UserRequestContext,
    @Body() body: CreateSiteRequestDto,
  ): Promise<MessageResponseWithIdDataDto> {
    const site = await this.siteService.create(ctx.data.userId, body);

    return {
      message: SUCCESS.EntityCreated('Site'),
      data: {
        id: site.id,
      },
    };
  }

  @Patch('/:id')
  @Require('admin')
  @ValidateResponse(MessageResponseWithIdDataDto)
  async update(
    @Query('id') id: string,
    @Body() body: UpdateSiteRequestDto,
  ): Promise<MessageResponseWithIdDataDto> {
    await this.siteService.update(id, body);

    return {
      message: SUCCESS.EntityUpdated('Site'),
      data: {
        id,
      },
    };
  }
}
