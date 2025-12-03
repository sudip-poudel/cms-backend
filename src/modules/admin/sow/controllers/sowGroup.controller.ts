import { SUCCESS } from '@/common/constants/successResponse';
import { ValidateResponse } from '@/common/decorators';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { IdDto } from '@/common/dto/idName.dto';
import { MessageResponseWithIdDataDto } from '@/common/dto/response.dto';
import { getPaginationResponse } from '@/common/utils/pagination.util';
import { Get, Query, Patch, Param, Body, Post, Delete } from '@nestjs/common';
import {
  CreateScopeOfWorkGroupRequestDto,
  GetSOWGroupResponseDto,
  ListSOWGroupQueryDto,
  ListSOWGroupResponseDto,
  UpdateSowGroupRequestDto,
} from '../dto/sowGroup.dto';
import { AdminSowGroupService } from '../services/sowGroup.service';
import { ControllerAdmin } from '@/common/decorators/controller.decorator';

@ControllerAdmin('sowGroup')
export class AdminSowGroupController {
  constructor(private readonly sowGroupService: AdminSowGroupService) {}

  @Get('')
  @Require('admin')
  @ValidateResponse(ListSOWGroupResponseDto)
  async sows(
    @Query() query: ListSOWGroupQueryDto,
  ): Promise<ListSOWGroupResponseDto> {
    const [data, total] = await this.sowGroupService.findMany({
      page: 0,
      take: 10,
    });

    return {
      message: SUCCESS.EntityFetched('Scope of Work'),
      data: data.map((sowGroup) => ({
        id: sowGroup.id,
        title: sowGroup.title,
        description: sowGroup.description,
      })),
      pagination: getPaginationResponse(data, total, query),
    };
  }

  @Get('/:id')
  @Require('admin')
  @ValidateResponse(GetSOWGroupResponseDto)
  async sow(@Param() param: IdDto): Promise<GetSOWGroupResponseDto> {
    const sowGroup = await this.sowGroupService.findOne(param.id);

    return {
      message: SUCCESS.EntityFetched('Scope of Work Group'),
      data: {
        id: sowGroup.id,
        title: sowGroup.title,
        description: sowGroup.description,
        sows: sowGroup.scopesOfWork.getItems().map((sow) => ({
          id: sow.id,
          title: sow.title,
          description: sow.description,
        })),
      },
    };
  }

  @Post('')
  @Require('admin')
  @ValidateResponse(MessageResponseWithIdDataDto)
  async create(
    @Body() body: CreateScopeOfWorkGroupRequestDto,
  ): Promise<MessageResponseWithIdDataDto> {
    const sowGroup = await this.sowGroupService.create(body);
    return {
      message: SUCCESS.EntityCreated('Sow Group'),
      data: {
        id: sowGroup.id,
      },
    };
  }

  @Patch('/:id')
  @Require('admin')
  @ValidateResponse(MessageResponseWithIdDataDto)
  async update(
    @Param() param: IdDto,
    @Body() body: UpdateSowGroupRequestDto,
  ): Promise<MessageResponseWithIdDataDto> {
    const sow = await this.sowGroupService.update(param.id, body);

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
    await this.sowGroupService.delete(param.id);

    return {
      message: SUCCESS.EntityDeleted('Scope of Work Group'),
      data: { id: param.id },
    };
  }
}
