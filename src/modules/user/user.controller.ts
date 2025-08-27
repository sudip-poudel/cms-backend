import { Controller, Post, Body, Patch, Param } from '@nestjs/common';
import { UserService } from './user.service';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { ValidateResponse } from '@/common/decorators';
import { MessageResponseWithIdDataDto } from '@/common/dto/response.dto';
import { SUCCESS } from '@/common/constants/successResponse';
import { Ctx, StaffRequestContext } from '@/common/decorators/ctx.decorator';
import {
  CreateGeneralDto,
  CreateManagerDto,
  UpdateGeneralDto,
  UpdateManagerDto,
} from './dto/user.dto';
import { PermissionAction, PermissionResource } from '@/types/permission';
import { IdDto } from '@/common/dto/idName.dto';
import { ApiTags } from '@nestjs/swagger';

ApiTags('User');
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  /**
   * Create a new manager user.
   */
  @Post('createManager')
  @Require({
    recource: PermissionResource.ADMIN,
    action: PermissionAction.EDIT,
  })
  @ValidateResponse(MessageResponseWithIdDataDto)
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

  /**
   * Update a manager .
   */
  @Patch('manager/:id')
  @Require({
    recource: PermissionResource.ADMIN,
    action: PermissionAction.EDIT,
  })
  @ValidateResponse(MessageResponseWithIdDataDto)
  async update(
    @Param() param: IdDto,
    @Body() data: UpdateManagerDto,
  ): Promise<MessageResponseWithIdDataDto> {
    const manager = await this.userService.updateManager(param.id, data);

    return {
      message: SUCCESS.EntityUpdated('Manager'),
      data: {
        id: manager.id,
      },
    };
  }

  /**
   * Create a new general user.
   */
  @Post('createGeneral')
  @Require({
    recource: PermissionResource.ADMIN,
    action: PermissionAction.EDIT,
  })
  @ValidateResponse(MessageResponseWithIdDataDto)
  async createGeneral(
    @Ctx('admin') ctx: StaffRequestContext,
    @Body() data: CreateGeneralDto,
  ): Promise<MessageResponseWithIdDataDto> {
    const manager = await this.userService.createGeneral(
      ctx.data.staffId,
      data,
    );
    return {
      message: SUCCESS.EntityCreated('General'),
      data: {
        id: manager.id,
      },
    };
  }

  /**
   * Update a general user.
   */
  @Patch('general/:id')
  @Require({
    recource: PermissionResource.ADMIN,
    action: PermissionAction.EDIT,
  })
  @ValidateResponse(MessageResponseWithIdDataDto)
  async updateGeneral(
    @Param() param: IdDto,
    @Body() data: UpdateGeneralDto,
  ): Promise<MessageResponseWithIdDataDto> {
    const manager = await this.userService.updateGeneral(param.id, data);

    return {
      message: SUCCESS.EntityUpdated('General'),
      data: {
        id: manager.id,
      },
    };
  }
}
