import {
  Controller,
  Post,
  Body,
  Patch,
  Param,
  UseInterceptors,
  UploadedFile,
  Delete,
  Get,
} from '@nestjs/common';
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
import { ApiConsumes, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';

ApiTags('User');
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('managers')
  @Require({
    recource: PermissionResource.ADMIN,
    action: PermissionAction.VIEW,
  })
  async getManagers(@Ctx('staff') ctx: StaffRequestContext): Promise<any> {
    const managers = await this.userService.getManagers();
    return managers.map((manager) => ({
      message: SUCCESS.EntityFetched('Managers'),
      data: {
        id: manager.id,
        name: manager.user.fullName,
      },
    }));
  }

  /**
   * Create a new manager user.
   */
  @Post('createManager')
  @Require({
    recource: PermissionResource.ADMIN,
    action: PermissionAction.EDIT,
  })
  @ApiConsumes('multipart/form-data')
  @ApiConsumes('application/json')
  @UseInterceptors(FileInterceptor('photo'))
  @ValidateResponse(MessageResponseWithIdDataDto)
  async createManager(
    @Ctx('staff') ctx: StaffRequestContext,
    @Body() body: CreateManagerDto,
    @UploadedFile() photo: Express.Multer.File,
  ): Promise<MessageResponseWithIdDataDto> {
    body.photo = photo;
    const manager = await this.userService.createManager(ctx.data.userId, body);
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
  @UseInterceptors(FileInterceptor('photo'))
  @ValidateResponse(MessageResponseWithIdDataDto)
  async update(
    @Ctx('staff') ctx: StaffRequestContext,
    @Param() param: IdDto,
    @Body() body: UpdateManagerDto,
    @UploadedFile() photo?: Express.Multer.File,
  ): Promise<MessageResponseWithIdDataDto> {
    body.photo = photo;

    const manager = await this.userService.updateManager(
      ctx.data.userId,
      param.id,
      body,
    );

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
    @Ctx('staff') ctx: StaffRequestContext,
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

  /**
   * Delete a manager user.
   */
  @Delete('manager/:id')
  @Require({
    recource: PermissionResource.ADMIN,
    action: PermissionAction.EDIT,
  })
  @ValidateResponse(MessageResponseWithIdDataDto)
  async deleteManager(
    @Ctx('staff') ctx: StaffRequestContext,
    @Param() param: IdDto,
  ): Promise<MessageResponseWithIdDataDto> {
    await this.userService.deleteManager(ctx.data.userId, param.id);
    return {
      message: SUCCESS.EntityDeleted('Manager'),
      data: {
        id: param.id,
      },
    };
  }
}
