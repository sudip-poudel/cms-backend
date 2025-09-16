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
  Query,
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
  ListGeneralResponseDto,
  ListManagerQueryDto,
  ListManagerResponseDto,
  UpdateGeneralDto,
  UpdateManagerDto,
} from './dto/user.dto';
import { PermissionAction, PermissionResource } from '@/types/permission';
import { IdDto } from '@/common/dto/idName.dto';
import { ApiConsumes, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { getPaginationResponse } from '@/common/utils/pagination.util';

ApiTags('User');
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('managers')
  @Require({
    recource: PermissionResource.ADMIN,
    action: PermissionAction.VIEW,
  })
  @ValidateResponse(ListManagerResponseDto)
  async getManagers(
    @Ctx('staff') _ctx: StaffRequestContext,
    @Query() query: ListManagerQueryDto,
  ): Promise<ListManagerResponseDto> {
    const [managers, total] = await this.userService.getManagers(query);

    return {
      message: SUCCESS.EntityFetched('Managers'),
      data: managers.map((manager) => ({
        id: manager.id,
        fullName: manager.user.fullName,
        email: manager.user.email,
        image: manager.user.image
          ? {
              id: manager.user.image.id,
              url: manager.user.image.url,
              name: manager.user.image.name,
            }
          : null,
        createdAt: manager.createdAt.toISOString(),
        createdBy: {
          id: manager.createdBy.id,
          name: manager.createdBy.fullName,
        },
      })),

      pagination: getPaginationResponse(managers, total, query),
    };
  }

  /**
   * List all generals.
   */
  @Get('general')
  @Require({
    recource: PermissionResource.ADMIN,
    action: PermissionAction.VIEW,
  })
  @ValidateResponse(ListGeneralResponseDto)
  async getGenerals(
    @Ctx('staff') _ctx: StaffRequestContext,
    @Query() query: ListManagerQueryDto,
  ): Promise<ListGeneralResponseDto> {
    const [generals, total] = await this.userService.getGenerals(query);

    return {
      message: SUCCESS.EntityFetched('Managers'),
      data: generals.map((manager) => ({
        id: manager.id,
        fullName: manager.user.fullName,
        email: manager.user.email,
        image: manager.user.image
          ? {
              id: manager.user.image.id,
              url: manager.user.image.url,
              name: manager.user.image.name,
            }
          : null,
        createdAt: manager.createdAt.toISOString(),
        createdBy: {
          id: manager.createdBy.id,
          name: manager.createdBy.fullName,
        },
      })),
      pagination: getPaginationResponse(generals, total, query),
    };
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
  async updateManager(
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
  @UseInterceptors(FileInterceptor('photo'))
  @ApiConsumes('multipart/form-data', 'application/json')
  async createGeneral(
    @Ctx('staff') ctx: StaffRequestContext,
    @Body() data: CreateGeneralDto,
    @UploadedFile() photo?: Express.Multer.File,
  ): Promise<MessageResponseWithIdDataDto> {
    if (photo) data.photo = photo;

    const manager = await this.userService.createGeneral(ctx.data.userId, data);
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
  @Delete('/:id')
  @Require({
    recource: PermissionResource.ADMIN,
    action: PermissionAction.EDIT,
  })
  @ValidateResponse(MessageResponseWithIdDataDto)
  async deleteUser(
    @Ctx('staff') ctx: StaffRequestContext,
    @Param() param: IdDto,
  ): Promise<MessageResponseWithIdDataDto> {
    await this.userService.deleteUser(ctx.data.userId, param.id);
    return {
      message: SUCCESS.EntityDeleted('User'),
      data: {
        id: param.id,
      },
    };
  }
}
