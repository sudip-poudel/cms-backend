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
  ListCustomerUserQueryDto,
  ListCustomerUserResponseDto,
  ListManagerQueryDto,
  ListManagerResponseDto,
  UpdateCleanerDto,
  UpdateManagerDto,
} from './dto/user.dto';
import {
  CleanerIdDto,
  CustomerUserIdDto,
  IdDto,
  ManagerIdDto,
} from '@/common/dto/idName.dto';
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

        user: {
          id: manager.user.id,
          fullName: manager.user.unwrap().fullName,
          email: manager.user.unwrap().email,
          image: manager.user.$.image
            ? {
                id: manager.user.$.image.$.id,
                url: manager.user.$.image.$.url,
                name: manager.user.$.image.$.name,
              }
            : null,
          createdAt: manager.user.unwrap().createdAt,
          createdBy: manager.user.$.createdBy
            ? {
                id: manager.user.$.createdBy.id,
                name: manager.user.$.createdBy.$.fullName,
              }
            : null,
        },
      })),

      pagination: getPaginationResponse(managers, total, query),
    };
  }

  @Get('customerUsers')
  @Require('admin', 'cleaner')
  @ValidateResponse(ListCustomerUserResponseDto)
  async getCustomerUsers(
    @Ctx('user') _ctx: UserRequestContext,
    @Query() query: ListCustomerUserQueryDto,
  ): Promise<ListCustomerUserResponseDto> {
    const [managers, total] = await this.userService.getCustomerUsers(query);

    return {
      message: SUCCESS.EntityFetched('Managers'),
      data: managers.map((manager) => ({
        id: manager.id,

        customer: {
          id: manager.customer.unwrap().id,
          name: manager.customer.unwrap().name,
        },

        user: {
          id: manager.user.id,
          fullName: manager.user.unwrap().fullName,
          email: manager.user.unwrap().email,
          image: manager.user.$.image
            ? {
                id: manager.user.$.image.$.id,
                url: manager.user.$.image.$.url,
                name: manager.user.$.image.$.name,
              }
            : null,
          createdAt: manager.user.unwrap().createdAt,
          createdBy: manager.user.$.createdBy
            ? {
                id: manager.user.$.createdBy.id,
                name: manager.user.$.createdBy.$.fullName,
              }
            : null,
        },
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

        user: {
          id: c.user.id,
          fullName: c.user.$.fullName,
          email: c.user.$.email,
          image: c.user.$.image
            ? {
                id: c.user.$.image.id,
                url: c.user.$.image.$.url,
                name: c.user.$.image.$.name,
              }
            : null,
          createdBy: c.user.$.createdBy
            ? {
                id: c.user.$.createdBy.id,
                name: c.user.$.createdBy.unwrap().fullName,
              }
            : null,
          createdAt: c.createdAt,
        },
      })),
      pagination: getPaginationResponse(cleaners, total, query),
    };
  }

  /**
   * Get a cleaner
   */
  @Get('cleaner/:cleanerId')
  @Require('admin')
  @ValidateResponse(GetCleanerResponseDto)
  async getGeneral(
    @Ctx('user') _ctx: UserRequestContext,
    @Param() param: CleanerIdDto,
  ): Promise<GetCleanerResponseDto> {
    const cleaner = await this.userService.getCleaner(param.cleanerId);

    return {
      message: SUCCESS.EntityFetched('Cleaner'),
      data: {
        id: cleaner.id,
        user: {
          id: cleaner.user.id,
          fullName: cleaner.user.$.fullName,
          email: cleaner.user.$.email,
          createdBy: cleaner.user.$.createdBy
            ? {
                id: cleaner.user.$.createdBy.id,
                name: cleaner.user.$.createdBy.$.fullName,
              }
            : null,
          image: cleaner.user.$.image
            ? {
                id: cleaner.user.$.image.id,
                url: cleaner.user.$.image.$.url,
                name: cleaner.user.$.image.$.name,
              }
            : null,
          createdAt: cleaner.user.$.createdAt,
        },
      },
    };
  }

  /**
   * Get a manager
   */
  @Get('customerUser/:customerUserId')
  @Require('admin')
  @ValidateResponse(GetManagerResponseDto)
  async getCustomerUser(
    @Ctx('user') _ctx: UserRequestContext,
    @Param() param: CustomerUserIdDto,
  ): Promise<GetManagerResponseDto> {
    const customerUser = await this.userService.getCustomerUser(
      param.customerUserId,
    );

    return {
      message: SUCCESS.EntityFetched('Manager'),
      data: {
        id: customerUser.id,
        user: {
          id: customerUser.user.id,
          fullName: customerUser.user.$.fullName,
          email: customerUser.user.$.email,
          image: customerUser.user.$.image
            ? {
                id: customerUser.user.$.image.id,
                url: customerUser.user.$.image.$.url,
                name: customerUser.user.$.image.$.name,
              }
            : null,
          createdAt: customerUser.user.$.createdAt,
          createdBy: customerUser.user.$.createdBy
            ? {
                id: customerUser.user.$.createdBy.id,
                name: customerUser.user.$.createdBy.$.fullName,
              }
            : null,
        },
      },
    };
  }

  /**
   * Get a manager
   */
  @Get('manager/:managerId')
  @Require('admin')
  @ValidateResponse(GetManagerResponseDto)
  async getManager(
    @Ctx('user') _ctx: UserRequestContext,
    @Param() param: ManagerIdDto,
  ): Promise<GetManagerResponseDto> {
    const manager = await this.userService.getManager(param.managerId);

    return {
      message: SUCCESS.EntityFetched('Manager'),
      data: {
        id: manager.id,
        user: {
          id: manager.user.id,
          fullName: manager.user.$.fullName,
          email: manager.user.$.email,
          image: manager.user.$.image
            ? {
                id: manager.user.$.image.id,
                url: manager.user.$.image.$.url,
                name: manager.user.$.image.$.name,
              }
            : null,
          createdAt: manager.user.$.createdAt,
          createdBy: manager.user.$.createdBy
            ? {
                id: manager.user.$.createdBy.id,
                name: manager.user.$.createdBy.$.fullName,
              }
            : null,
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
  @Patch('manager/:managerId')
  @Require('admin')
  @UseInterceptors(FileInterceptor('photo'))
  @ApiConsumes('multipart/form-data', 'application/json')
  @ValidateResponse(MessageResponseWithIdDataDto)
  async updateManager(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: ManagerIdDto,
    @Body() body: UpdateManagerDto,
    @UploadedFile() photo?: Express.Multer.File,
  ): Promise<MessageResponseWithIdDataDto> {
    body.photo = photo;

    const manager = await this.userService.updateManager(
      ctx.data.userId,
      param.managerId,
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
  @Patch('cleaner/:cleanerId')
  @Require('admin')
  @ApiConsumes('multipart/form-data')
  @ApiConsumes('application/json')
  @ValidateResponse(MessageResponseWithIdDataDto)
  @UseInterceptors(FileInterceptor('photo'))
  async updateGeneral(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: CleanerIdDto,
    @Body() body: UpdateCleanerDto,
    @UploadedFile() photo: Express.Multer.File,
  ): Promise<MessageResponseWithIdDataDto> {
    body.photo = photo;

    const manager = await this.userService.updateCleaner(
      param.cleanerId,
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
  @Patch('customerUser/:customerUserId')
  @Require('admin')
  @ApiConsumes('multipart/form-data')
  @ApiConsumes('application/json')
  @ValidateResponse(MessageResponseWithIdDataDto)
  @UseInterceptors(FileInterceptor('photo'))
  async updateCustomerUser(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: CustomerUserIdDto,
    @Body() body: UpdateCleanerDto,
    @UploadedFile() photo: Express.Multer.File,
  ): Promise<MessageResponseWithIdDataDto> {
    body.photo = photo;

    const manager = await this.userService.updateCustomerUser(
      param.customerUserId,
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
