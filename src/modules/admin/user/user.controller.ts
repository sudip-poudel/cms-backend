import {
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
import { AdminUserService } from './user.service';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { ValidateResponse } from '@/common/decorators';
import { MessageResponseWithIdDataDto } from '@/common/dto/response.dto';
import { SUCCESS } from '@/common/constants/successResponse';
import { Ctx, UserRequestContext } from '@/common/decorators/ctx.decorator';
import {
  CreateGeneralDto,
  CreateManagerDto,
  GetGeneralResponseDto,
  GetManagerResponseDto,
  ListGeneralResponseDto,
  ListManagerQueryDto,
  ListManagerResponseDto,
  UpdateGeneralDto,
  UpdateManagerDto,
} from './dto/user.dto';
import { IdDto } from '@/common/dto/idName.dto';
import { ApiConsumes, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { getPaginationResponse } from '@/common/utils/pagination.util';
import { ControllerAdmin } from '@/common/decorators/controller.decorator';

ApiTags('User');
@ControllerAdmin('user')
export class AdminUserController {
  constructor(private readonly userService: AdminUserService) {}

  @Get('managers')
  @Require('admin', 'staff')
  @ValidateResponse(ListManagerResponseDto)
  async getManagers(
    @Ctx('user') _ctx: UserRequestContext,
    @Query() query: ListManagerQueryDto,
  ): Promise<ListManagerResponseDto> {
    const [managers, total] = await this.userService.getManagers(query);

    return {
      message: SUCCESS.EntityFetched('Managers'),
      data: managers.map((manager) => ({
        id: manager.id,
        fullName: manager.fullName,
        email: manager.email,
        image: manager.image
          ? {
              id: manager.image.id,
              url: manager.image.$.url,
              name: manager.image.$.name,
            }
          : null,
        createdAt: manager.createdAt,
        createdBy: {
          id: manager.createdBy.id,
          name: manager.createdBy.$.fullName,
        },
      })),

      pagination: getPaginationResponse(managers, total, query),
    };
  }

  /**
   * List all generals.
   */
  @Get('general')
  @Require('admin')
  @ValidateResponse(ListGeneralResponseDto)
  async getGenerals(
    @Ctx('user') _ctx: UserRequestContext,
    @Query() query: ListManagerQueryDto,
  ): Promise<ListGeneralResponseDto> {
    const [generals, total] = await this.userService.getGenerals(query);

    return {
      message: SUCCESS.EntityFetched('Managers'),
      data: generals.map((manager) => ({
        id: manager.id,
        fullName: manager.fullName,
        email: manager.email,
        image: manager.image
          ? {
              id: manager.image.id,
              url: manager.image.$.url,
              name: manager.image.$.name,
            }
          : null,
        createdAt: manager.createdAt.toISOString(),
      })),
      pagination: getPaginationResponse(generals, total, query),
    };
  }

  /**
   * Get a manager
   */
  @Get('general/:id')
  @Require('admin')
  @ValidateResponse(GetGeneralResponseDto)
  async getGeneral(
    @Ctx('user') _ctx: UserRequestContext,
    @Param() param: IdDto,
  ): Promise<GetGeneralResponseDto> {
    const manager = await this.userService.getGeneral(param.id);

    return {
      message: SUCCESS.EntityFetched('Cleaner'),
      data: {
        id: manager.id,
        fullName: manager.fullName,
        email: manager.email,
        image: manager.image
          ? {
              id: manager.image.id,
              url: manager.image.$.url,
              name: manager.image.$.name,
            }
          : null,
        createdAt: manager.createdAt.toISOString(),
        // createdBy: {
        //   id: manager.createdBy.id,
        //   name: manager.createdBy.fullName,
        // },
      },
    };
  }

  /**
   * Get a manager
   */
  @Get('manager/:id')
  @Require('admin')
  @ValidateResponse(GetManagerResponseDto)
  async getManager(
    @Ctx('user') _ctx: UserRequestContext,
    @Param() param: IdDto,
  ): Promise<GetManagerResponseDto> {
    const manager = await this.userService.getManager(param.id);

    return {
      message: SUCCESS.EntityFetched('Manager'),
      data: {
        id: manager.id,
        fullName: manager.fullName,
        email: manager.email,
        image: manager.image
          ? {
              id: manager.image.id,
              url: manager.image.$.url,
              name: manager.image.$.name,
            }
          : null,
        createdAt: manager.createdAt,
        createdBy: {
          id: manager.createdBy.id,
          name: manager.createdBy.$.fullName,
        },
      },
    };
  }

  /**
   * Create a new manager user.
   */
  @Post('createManager')
  @Require('admin')
  @ApiConsumes('multipart/form-data')
  @ApiConsumes('application/json')
  @UseInterceptors(FileInterceptor('photo'))
  @ValidateResponse(MessageResponseWithIdDataDto)
  async createManager(
    @Ctx('user') ctx: UserRequestContext,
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
  @Require('admin')
  @UseInterceptors(FileInterceptor('photo'))
  @ApiConsumes('multipart/form-data', 'application/json')
  @ValidateResponse(MessageResponseWithIdDataDto)
  async updateManager(
    @Ctx('user') ctx: UserRequestContext,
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
  @Require('admin')
  @ValidateResponse(MessageResponseWithIdDataDto)
  @UseInterceptors(FileInterceptor('photo'))
  @ApiConsumes('multipart/form-data', 'application/json')
  async createGeneral(
    @Ctx('user') ctx: UserRequestContext,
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
  @Require('admin')
  @ApiConsumes('multipart/form-data')
  @ApiConsumes('application/json')
  @ValidateResponse(MessageResponseWithIdDataDto)
  @UseInterceptors(FileInterceptor('photo'))
  async updateGeneral(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: IdDto,
    @Body() body: UpdateGeneralDto,
    @UploadedFile() photo: Express.Multer.File,
  ): Promise<MessageResponseWithIdDataDto> {
    body.photo = photo;

    const manager = await this.userService.updateGeneral(
      param.id,
      ctx.data.userId,
      body,
    );

    return {
      message: SUCCESS.EntityUpdated('General'),
      data: {
        id: manager.id,
      },
    };
  }

  /**
   * Delete a user.
   */
  @Delete('/:id')
  @Require('admin')
  @ValidateResponse(MessageResponseWithIdDataDto)
  async deleteUser(
    @Ctx('user') ctx: UserRequestContext,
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

  /**
   * Delete a manager.
   */
  @Delete('manager/:id')
  @Require('admin')
  @ValidateResponse(MessageResponseWithIdDataDto)
  async deleteManager(
    @Ctx('user') _ctx: UserRequestContext,
    @Param() param: IdDto,
  ): Promise<MessageResponseWithIdDataDto> {
    await this.userService.deleteManager(param.id);
    return {
      message: SUCCESS.EntityDeleted('Manager'),
      data: {
        id: param.id,
      },
    };
  }
}
