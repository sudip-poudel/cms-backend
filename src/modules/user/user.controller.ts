import { Controller, Post, Body, Patch, Param } from '@nestjs/common';
import { UserService } from './user.service';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { ValidateResponse } from '@/common/decorators';
import { MessageResponseWithIdDataDto } from '@/common/dto/response.dto';
import { SUCCESS } from '@/common/constants/successResponse';
import { Ctx, StaffRequestContext } from '@/common/decorators/ctx.decorator';
import { CreateManagerDto, UpdateManagerDto } from './dto/user.dto';
import { PermissionAction, PermissionRecource } from '@/types/permission';
import { Transactional } from '@mikro-orm/core';
import { IdDto } from '@/common/dto/idName.dto';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('createManager')
  @Require({
    recource: PermissionRecource.ADMIN,
    action: PermissionAction.EDIT,
  })
  @ValidateResponse(MessageResponseWithIdDataDto)
  @Transactional()
  async createManager(
    @Ctx('admin') ctx: StaffRequestContext,
    @Body() data: CreateManagerDto,
  ): Promise<MessageResponseWithIdDataDto> {
    const manager = await this.userService.createManager(
      ctx.data.staffId,
      data,
    );
    return {
      message: SUCCESS.EntityCreated('Manager'),
      data: {
        id: manager.id,
      },
    };
  }

  @Patch('manager/:id')
  update(@Param() param: IdDto, @Body() data: UpdateManagerDto) {
    return this.userService.updateManager(param.id, data);
  }
}
