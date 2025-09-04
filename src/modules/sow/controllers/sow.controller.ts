import { Controller, Get, Query } from '@nestjs/common';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { PermissionAction, PermissionResource } from '@/types/permission';
import { ValidateResponse } from '@/common/decorators';
import { ListSOWQueryDto, ListSOWResponseDto } from '../dto/sow.dto';
import { SUCCESS } from '@/common/constants/successResponse';
import { SowService } from '../services/sow.service';
import { getPaginationResponse } from '@/common/utils/pagination.util';

@Controller('sow')
export class SowController {
  constructor(private readonly sowService: SowService) {}

  @Get('')
  @Require({
    recource: PermissionResource.MANAGER,
    action: PermissionAction.VIEW,
  })
  @ValidateResponse(ListSOWResponseDto)
  async getAllSOW(
    @Query() query: ListSOWQueryDto,
  ): Promise<ListSOWResponseDto> {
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
}
