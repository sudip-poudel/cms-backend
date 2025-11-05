import { SUCCESS } from '@/common/constants/successResponse';
import { ValidateResponse } from '@/common/decorators';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { IdDto } from '@/common/dto/idName.dto';
import {
  MessageResponseDto,
  MessageResponseWithIdDataDto,
} from '@/common/dto/response.dto';
import { getPaginationResponse } from '@/common/utils/pagination.util';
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
  GetSOWGroupResponseDto,
  ListSOWGroupQueryDto,
  ListSOWGroupResponseDto,
  UpdateSowGroupRequestDto,
} from '../dto/sowGroup.dto';
import { SowGroupService } from '../services/sowGroup.service';

@Controller('sowGroup')
export class SowGroupController {
  constructor(private readonly sowGroupService: SowGroupService) {}

  @Get('')
  @Require('admin', 'staff')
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
  @Require('admin', 'staff')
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
  @Require('admin', 'staff')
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
  @Require('admin', 'staff')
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
