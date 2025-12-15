import { Body, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { ValidateResponse } from '@/common/decorators';
import {
  CreateScopeOfWorkRequestDto,
  GetSOWResponseDto,
  ListSOWQueryDto,
  ListSOWResponseDto,
  UpdateScopeOfWorkRequestDto,
} from '../dto/sow.dto';
import { SUCCESS } from '@/common/constants/successResponse';
import { AdminSowService } from '../services/sow.service';
import { getPaginationResponse } from '@/common/utils/pagination.util';
import { IdDto } from '@/common/dto/idName.dto';
import { MessageResponseWithIdDataDto } from '@/common/dto/response.dto';
import { Ctx, UserRequestContext } from '@/common/decorators/ctx.decorator';
import { ControllerAdmin } from '@/common/decorators/controller.decorator';

@ControllerAdmin('sow')
export class AdminSowController {
  constructor(private readonly sowService: AdminSowService) {}

  @Get('')
  @Require('admin')
  @ValidateResponse(ListSOWResponseDto)
  async sows(@Query() query: ListSOWQueryDto): Promise<ListSOWResponseDto> {
    const [data, total] = await this.sowService.findMany({ page: 0, take: 10 });

    return {
      message: SUCCESS.EntityFetched('Scope of Work'),
      data: data.map((sow) => ({
        id: sow.id,
        title: sow.title,
        description: sow.description,
        group: sow.sowGroup
          ? { id: sow.sowGroup.id, name: sow.sowGroup.$.title }
          : null,
      })),
      pagination: getPaginationResponse(data, total, query),
    };
  }

  @Get('/:id')
  @Require('admin')
  @ValidateResponse(GetSOWResponseDto)
  async sow(@Param() param: IdDto): Promise<GetSOWResponseDto> {
    const sow = await this.sowService.findOne(param.id);

    return {
      message: SUCCESS.EntityFetched('SOW'),

      data: {
        id: sow.id,
        title: sow.title,
        description: sow.description,
        group: sow.sowGroup
          ? { id: sow.sowGroup.id, name: sow.sowGroup.$.title }
          : null,
      },
    };
  }

  @Post('')
  @Require('admin')
  @ValidateResponse(MessageResponseWithIdDataDto)
  async create(
    @Ctx('user') ctx: UserRequestContext,
    @Body() body: CreateScopeOfWorkRequestDto,
  ): Promise<MessageResponseWithIdDataDto> {
    const sow = await this.sowService.create(ctx.data.userId, body);

    return {
      message: SUCCESS.EntityCreated('Scope Of Work'),
      data: {
        id: sow.id,
      },
    };
  }

  @Patch('/:id')
  @Require('admin')
  @ValidateResponse(MessageResponseWithIdDataDto)
  async update(
    @Param() param: IdDto,
    @Body() body: UpdateScopeOfWorkRequestDto,
  ): Promise<MessageResponseWithIdDataDto> {
    const sow = await this.sowService.update(param.id, body);

    return {
      message: SUCCESS.EntityUpdated('Scope of Work'),
      data: {
        id: sow.id,
      },
    };
  }

  @Delete('/:id')
  @Require('admin')
  @ValidateResponse(MessageResponseWithIdDataDto)
  async delete(@Param() param: IdDto): Promise<MessageResponseWithIdDataDto> {
    await this.sowService.delete(param.id);

    return {
      message: SUCCESS.EntityDeleted('Scope of Work'),
      data: { id: param.id },
    };
  }
}
