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
  CreateCleanerDto,
  CreateCustomerUserRequestDto,
  CreateManagerDto,
  GetCleanerResponseDto,
  GetManagerResponseDto,
  ListCleanerResponseDto,
  ListManagerQueryDto,
  ListManagerResponseDto,
  UpdateCleanerDto,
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
  @Require('admin', 'cleaner')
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
        createdBy: manager.createdBy
          ? {
              id: manager.createdBy.id,
              name: manager.createdBy.$.fullName,
            }
          : null,
      })),

      pagination: getPaginationResponse(managers, total, query),
    };
  }

  /**
   * List all cleaners.
   */
  @Get('cleaner')
  @Require('admin')
  @ValidateResponse(ListCleanerResponseDto)
  async getGenerals(
    @Ctx('user') _ctx: UserRequestContext,
    @Query() query: ListManagerQueryDto,
  ): Promise<ListCleanerResponseDto> {
    const [cleaners, total] = await this.userService.getCleaners(query);

    return {
      message: SUCCESS.EntityFetched('Cleaners'),
      data: cleaners.map((c) => ({
        id: c.id,
        fullName: c.fullName,
        email: c.email,
        image: c.image
          ? {
              id: c.image.id,
              url: c.image.$.url,
              name: c.image.$.name,
            }
          : null,

        createdBy: c.createdBy
          ? {
              id: c.createdBy.id,
              name: c.createdBy.unwrap().fullName,
            }
          : null,
        createdAt: c.createdAt.toISOString(),
      })),
      pagination: getPaginationResponse(cleaners, total, query),
    };
  }

  /**
   * Get a manager
   */
  @Get('cleaner/:id')
  @Require('admin')
  @ValidateResponse(GetCleanerResponseDto)
  async getGeneral(
    @Ctx('user') _ctx: UserRequestContext,
    @Param() param: IdDto,
  ): Promise<GetCleanerResponseDto> {
    const cleaner = await this.userService.getCleaner(param.id);

    return {
      message: SUCCESS.EntityFetched('Cleaner'),
      data: {
        id: cleaner.id,
        fullName: cleaner.fullName,
        email: cleaner.email,
        createdBy: cleaner.createdBy
          ? {
              id: cleaner.createdBy.id,
              name: cleaner.createdBy.$.fullName,
            }
          : null,
        image: cleaner.image
          ? {
              id: cleaner.image.id,
              url: cleaner.image.$.url,
              name: cleaner.image.$.name,
            }
          : null,
        createdAt: cleaner.createdAt.toISOString(),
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
        createdBy: manager.createdBy
          ? {
              id: manager.createdBy.id,
              name: manager.createdBy.$.fullName,
            }
          : null,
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
   * Create a new cleaner.
   */
  @Post('createCleaner')
  @Require('admin')
  @ValidateResponse(MessageResponseWithIdDataDto)
  @UseInterceptors(FileInterceptor('photo'))
  @ApiConsumes('multipart/form-data', 'application/json')
  async createGeneral(
    @Ctx('user') ctx: UserRequestContext,
    @Body() data: CreateCleanerDto,
    @UploadedFile() photo?: Express.Multer.File,
  ): Promise<MessageResponseWithIdDataDto> {
    if (photo) data.photo = photo;

    const manager = await this.userService.createCleaner(ctx.data.userId, data);
    return {
      message: SUCCESS.EntityCreated('General'),
      data: {
        id: manager.id,
      },
    };
  }

  /**
   * Update a cleaner.
   */
  @Patch('cleaner/:id')
  @Require('admin')
  @ApiConsumes('multipart/form-data')
  @ApiConsumes('application/json')
  @ValidateResponse(MessageResponseWithIdDataDto)
  @UseInterceptors(FileInterceptor('photo'))
  async updateGeneral(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: IdDto,
    @Body() body: UpdateCleanerDto,
    @UploadedFile() photo: Express.Multer.File,
  ): Promise<MessageResponseWithIdDataDto> {
    body.photo = photo;

    const manager = await this.userService.updateCleaner(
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
   * Create a new custoer manager.
   */
  @Post('createCustomerManager')
  @Require('admin')
  @ValidateResponse(MessageResponseWithIdDataDto)
  @UseInterceptors(FileInterceptor('photo'))
  @ApiConsumes('multipart/form-data', 'application/json')
  async createCustomerUser(
    @Ctx('user') ctx: UserRequestContext,
    @Body() data: CreateCustomerUserRequestDto,
    @UploadedFile() photo?: Express.Multer.File,
  ): Promise<MessageResponseWithIdDataDto> {
    if (photo) data.photo = photo;

    const manager = await this.userService.createCustomerUser(
      ctx.data.userId,
      data,
    );
    return {
      message: SUCCESS.EntityCreated('Customer Manager'),
      data: {
        id: manager.id,
      },
    };
  }

  /**
   * Update a cleaner.
   */
  @Patch('customerUser/:id')
  @Require('admin')
  @ApiConsumes('multipart/form-data')
  @ApiConsumes('application/json')
  @ValidateResponse(MessageResponseWithIdDataDto)
  @UseInterceptors(FileInterceptor('photo'))
  async updateCustomerUser(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: IdDto,
    @Body() body: UpdateCleanerDto,
    @UploadedFile() photo: Express.Multer.File,
  ): Promise<MessageResponseWithIdDataDto> {
    body.photo = photo;

    const manager = await this.userService.updateCustomerUser(
      param.id,
      ctx.data.userId,
      body,
    );

    return {
      message: SUCCESS.EntityUpdated('Customer manager'),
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
}
