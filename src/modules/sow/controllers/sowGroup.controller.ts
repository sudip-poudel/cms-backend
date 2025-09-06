import { SUCCESS } from '@/common/constants/successResponse';
import { ValidateResponse } from '@/common/decorators';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { IdDto } from '@/common/dto/idName.dto';
import {
  MessageResponseDto,
  MessageResponseWithIdDataDto,
} from '@/common/dto/response.dto';
import { getPaginationResponse } from '@/common/utils/pagination.util';
import { PermissionResource, PermissionAction } from '@/types/permission';
import {
  Controller,
  Get,
  Query,
  Patch,
  Param,
  Body,
  Post,
} from '@nestjs/common';
import {
  CreateScopeOfWorkGroupRequestDto,
  ListSOWGroupQueryDto,
  ListSOWGroupResponseDto,
  UpdateSowGroupRequestDto,
} from '../dto/sowGroup.dto';
import { SowGroupService } from '../services/sowGroup.service';

@Controller('sowGroup')
export class SowGroupController {
  constructor(private readonly sowGroupService: SowGroupService) {}

  @Get('')
  @Require(
    {
      recource: PermissionResource.MANAGER,
      action: PermissionAction.VIEW,
    },
    {
      recource: PermissionResource.ADMIN,
      action: PermissionAction.VIEW,
    },
  )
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

  @Post('')
  @Require(
    {
      recource: PermissionResource.MANAGER,
      action: PermissionAction.EDIT,
    },
    {
      recource: PermissionResource.ADMIN,
      action: PermissionAction.EDIT,
    },
  )
  @ValidateResponse(MessageResponseDto)
  async create(
    @Body() body: CreateScopeOfWorkGroupRequestDto,
  ): Promise<MessageResponseDto> {
    await this.sowGroupService.create(body);
    return {
      message: SUCCESS.EntityCreated('Sow Group'),
    };
  }

  @Patch('/:id')
  @Require(
    {
      recource: PermissionResource.MANAGER,
      action: PermissionAction.EDIT,
    },
    {
      recource: PermissionResource.ADMIN,
      action: PermissionAction.EDIT,
    },
  )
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
}
