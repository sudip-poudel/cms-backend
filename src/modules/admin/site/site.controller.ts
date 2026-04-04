import { Body, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { AdminSiteService } from './site.service';
import { Require } from '@/common/decorators/requiredRole.decorator';
import {
  Ctx,
  CustomerRequestContext,
  UserRequestContext,
} from '@/common/decorators/ctx.decorator';
import {
  CreateSiteRequestDto,
  GetSiteResponseDto,
  ListSiteCleanersResponseDto,
  ListSiteCleanersQueryDto,
  ListSiteQueryDto,
  ListSiteResponseDto,
  SiteIdDto,
  UpdateSiteRequestDto,
  GenerateQrTokenResponseDto,
  GenerateQrTokenRequestDto,
} from './site.dto';
import { MessageResponseWithIdDataDto } from '@/common/dto/response.dto';
import { SUCCESS } from '@/common/constants/successResponse';
import { getPaginationResponse } from '@/common/utils/pagination.util';
import { ValidateResponse } from '@/common/decorators';
import { Transaction } from '@/common/decorators/transaction.decorator';
import { IdDto } from '@/common/dto/idName.dto';
import { ControllerAdmin } from '@/common/decorators/controller.decorator';
import { Throws } from '@/common/decorators/throws.decorator';
import {
  NotAuthorizedException,
  ValidationException,
} from '@/common/error/common.errors';

@ControllerAdmin('site')
export class AdminSiteController {
  constructor(private readonly siteService: AdminSiteService) {}

  @Get('')
  @Require('admin', 'manager')
  @ValidateResponse(ListSiteResponseDto)
  async sites(
    @Ctx('user') ctx: UserRequestContext,
    @Query() query: ListSiteQueryDto,
  ): Promise<ListSiteResponseDto> {
    const [data, total] = await this.siteService.findMany(
      ctx,
      ctx.data.userId,
      query,
    );

    return {
      message: SUCCESS.EntityFetched('Site'),
      data: data.map((site) => ({
        id: site.id,
        title: site.title,
        description: site.description,
        location: {
          address: site.location.address,
          longitude: site.location.longitude,
          latitude: site.location.latitude,
          postcode: site.location.postcode,
          placeId: site.location.placeId,
          tolerableRadius: site.location.tolerableRadius,
        },
        customer: { id: site.customer.id, name: site.customer.unwrap().name },
        createdBy: site.createdBy
          ? { id: site.createdBy.id, name: site.createdBy.unwrap().fullName }
          : null,
      })),
      pagination: getPaginationResponse(data, total, query),
    };
  }

  @Get('/cleaners/:siteId')
  @Require('admin', 'manager')
  @ValidateResponse(ListSiteCleanersResponseDto)
  async siteCleaners(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: SiteIdDto,
    @Query() query: ListSiteCleanersQueryDto,
  ): Promise<ListSiteCleanersResponseDto> {
    const [data, total] = await this.siteService.siteCleaners(
      ctx,
      ctx.data.userId,
      param.siteId,
      query,
    );

    return {
      message: SUCCESS.EntityFetched('Site Cleaners'),
      data: data.map((site) => ({
        id: site.cleaner.id,
        name: site.cleaner.user.unwrap().fullName,
        userId: site.cleaner.user.id,
      })),
      pagination: getPaginationResponse(data, total, query),
    };
  }

  @Get('/:id')
  @Require('admin', 'manager')
  @ValidateResponse(GetSiteResponseDto)
  async site(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: IdDto,
  ): Promise<GetSiteResponseDto> {
    const site = await this.siteService.findOne(ctx, ctx.data.userId, param.id);

    return {
      message: SUCCESS.EntityFetched('Site'),
      data: {
        id: site.id,
        customer: {
          id: site.customer.id,
          name: site.customer.unwrap().name,
        },
        description: site.description,
        location: {
          address: site.location.address,
          longitude: site.location.longitude,
          latitude: site.location.latitude,
          postcode: site.location.postcode,
          placeId: site.location.placeId,
          tolerableRadius: site.location.tolerableRadius,
        },
        siteCleaners: site.siteCleaners
          .getItems()
          .filter((a) => a.cleaner !== null)
          .map((sc) => ({
            id: sc.cleaner.id,
            name: sc.cleaner.user.unwrap().fullName,
          })),
        siteManagers: site.siteManagers.getItems().map((sm) => ({
          id: sm.manager.id,
          name: sm.manager.user.unwrap().fullName,
        })),
        createdBy: site.createdBy
          ? { id: site.createdBy.id, name: site.createdBy.unwrap().fullName }
          : null,
        title: site.title,
      },
    };
  }

  @Post('')
  @Require('admin', 'manager')
  @Transaction()
  @ValidateResponse(MessageResponseWithIdDataDto)
  async create(
    @Ctx('user') ctx: UserRequestContext,
    @Body() body: CreateSiteRequestDto,
  ): Promise<MessageResponseWithIdDataDto> {
    const site = await this.siteService.create(ctx, ctx.data.userId, body);

    return {
      message: SUCCESS.EntityCreated('Site'),
      data: {
        id: site.id,
      },
    };
  }

  @Post('qr/generate')
  @Require('admin', 'manager')
  @ValidateResponse(GenerateQrTokenResponseDto)
  @Throws(NotAuthorizedException, ValidationException)
  async generateQr(
    @Ctx('user') ctx: CustomerRequestContext,
    @Body() body: GenerateQrTokenRequestDto,
  ): Promise<GenerateQrTokenResponseDto> {
    const token = await this.siteService.generateQrToken(ctx, body);

    return {
      message: SUCCESS.EntityFetched('Qr code'),
      data: {
        token,
      },
    };
  }

  @Patch('/:id')
  @Require('admin')
  @Transaction()
  @ValidateResponse(MessageResponseWithIdDataDto)
  async update(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: IdDto,
    @Body() body: UpdateSiteRequestDto,
  ): Promise<MessageResponseWithIdDataDto> {
    await this.siteService.update(ctx, ctx.data.userId, param.id, body);

    return {
      message: SUCCESS.EntityUpdated('Site'),
      data: {
        id: param.id,
      },
    };
  }

  @Delete('/:id')
  @Require('admin')
  @Transaction()
  @ValidateResponse(MessageResponseWithIdDataDto)
  async delete(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: IdDto,
  ): Promise<MessageResponseWithIdDataDto> {
    await this.siteService.delete(ctx, param.id);

    return {
      message: SUCCESS.EntityDeleted('Site'),
      data: { id: param.id },
    };
  }
}
