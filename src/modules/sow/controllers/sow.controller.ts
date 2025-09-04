import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { PermissionAction, PermissionResource } from '@/types/permission';
import { ValidateResponse } from '@/common/decorators';
import {
  GetSOWResponseDto,
  ListSOWQueryDto,
  ListSOWResponseDto,
  UpdateScopeOfWorkRequestDto,
} from '../dto/sow.dto';
import { SUCCESS } from '@/common/constants/successResponse';
import { SowService } from '../services/sow.service';
import { getPaginationResponse } from '@/common/utils/pagination.util';
import { IdDto } from '@/common/dto/idName.dto';
import { MessageResponseWithIdDataDto } from '@/common/dto/response.dto';

@Controller('sow')
export class SowController {
  constructor(private readonly sowService: SowService) {}

  @Get('')
  @Require({
    recource: PermissionResource.MANAGER,
    action: PermissionAction.VIEW,
  })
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
          ? { id: sow.sowGroup.id, name: sow.sowGroup.title }
          : null,
      })),
      pagination: getPaginationResponse(data, total, query),
    };
  }

  @Get('/:id')
  @Require({
    recource: PermissionResource.MANAGER,
    action: PermissionAction.VIEW,
  })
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
          ? { id: sow.sowGroup.id, name: sow.sowGroup.title }
          : null,
      },
    };
  }

  @Patch('/:id')
  @Require({
    recource: PermissionResource.MANAGER,
    action: PermissionAction.VIEW,
  })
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
}
