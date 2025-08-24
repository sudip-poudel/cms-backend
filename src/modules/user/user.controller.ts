import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Transactional } from '@mikro-orm/core';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { UserRole } from '@/types/common';
import { ValidateResponse } from '@/common/decorators';
import { MessageResponseWithIdDataDto } from '@/common/dto/response.dto';
import { SUCCESS } from '@/common/constants/successResponse';
import { AdminRequestContext, Ctx } from '@/common/decorators/ctx.decorator';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @Transactional()
  async create(@Body() createUserDto: CreateUserDto) {
    const data = await this.userService.create(createUserDto);
    return {
      message: 'User created successfully',
      data,
    };
  }

  @Get()
  findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(+id);
  }

  @Post('createManager')
  @Require(UserRole.ADMIN)
  @ValidateResponse(MessageResponseWithIdDataDto)
  async createManager(
    @Ctx('admin')ctx:  AdminRequestContext
    @Body() data: { email: string; password: string },
  ): Promise<MessageResponseWithIdDataDto> {
    const manager = await this.userService.createManager(data);
    return {
      message: SUCCESS.EntityCreated('Manager'),
      data: {
        id: manager.id,
      },
    };
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(+id, updateUserDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.userService.remove(+id);
  }
}
