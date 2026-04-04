import { Body, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { AdminCustomerService } from '../services/customer.service';
import {
  ListCustomerResponseDto,
  CreateCustomerRequestDto,
  GetCustomerResponseDto,
  UpdateCustomerRequestDto,
  ListCustomersQueryDto,
  ListCustomerManagersResponseDto,
  ListCustomerManagersQueryDto,
} from '../dto/customer.dto';
import { ValidateResponse } from '@/common/decorators';
import { SUCCESS } from '@/common/constants/successResponse';
import { getPaginationResponse } from '@/common/utils/pagination.util';
import { Ctx, UserRequestContext } from '@/common/decorators/ctx.decorator';
import {
  MessageResponseDto,
  MessageResponseWithIdDataDto,
} from '@/common/dto/response.dto';
import { CustomerIdDto, IdDto } from '@/common/dto/idName.dto';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { ControllerAdmin } from '@/common/decorators/controller.decorator';

@ControllerAdmin('customer')
export class AdminCustomerController {
  constructor(private readonly customerService: AdminCustomerService) {}

  @Get('')
  @Require('admin', 'manager')
  @ValidateResponse(ListCustomerResponseDto)
  async customers(
    @Ctx('user') ctx: UserRequestContext,
    @Query() query: ListCustomersQueryDto,
  ): Promise<ListCustomerResponseDto> {
    const [customers, total] = await this.customerService.findMany(
      ctx,
      ctx.data.userId,
      query,
    );

    return {
      message: SUCCESS.EntityFetched('Customer'),

      data: customers.map((c) => ({
        id: c.id,
        name: c.name,
        createdBy: {
          id: c.createdBy.id,
          name: c.createdBy.unwrap().fullName,
        },
        email: c.email,
      })),
      pagination: getPaginationResponse(customers, total, query),
    };
  }

  // /**
  //  * Get assigned customer of current manager
  //  */
  // @Get('/manager')
  // @Require('manager')
  // @ValidateResponse(ListCustomerResponseDto)
  // async managerCustomers(
  //   @Ctx('user') ctx: UserRequestContext,
  //   @Query() query: ListCustomersQueryDto,
  // ): Promise<ListCustomerResponseDto> {
  //   const [customers, total] = await this.customerService.findMany(
  //     ctx,
  //     ctx.data.userId,
  //     query,
  //   );
  //
  //   return {
  //     message: SUCCESS.EntityFetched('Customer'),
  //
  //     data: customers.map((c) => ({
  //       id: c.id,
  //       name: c.name,
  //       createdBy: {
  //         id: c.createdBy.id,
  //         name: c.createdBy.unwrap().fullName,
  //       },
  //       email: c.email,
  //     })),
  //     pagination: getPaginationResponse(customers, total, query),
  //   };
  // }

  @Get('/managers/:customerId')
  @Require('admin', 'manager')
  @ValidateResponse(ListCustomerManagersResponseDto)
  async customerManagers(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: CustomerIdDto,
    @Query() query: ListCustomerManagersQueryDto,
  ): Promise<ListCustomerManagersResponseDto> {
    const [managers, total] = await this.customerService.findManagers(
      ctx,
      ctx.data.userId,
      param.customerId,
      query,
    );

    return {
      message: SUCCESS.EntityFetched('Customer Managers'),
      data: managers.map((m) => ({
        id: m.id,
        user: {
          id: m.user.id,
          name: m.user.unwrap().fullName,
        },
      })),
      pagination: getPaginationResponse(managers, total, query),
    };
  }

  @Get(':id')
  @Require('admin', 'manager')
  @ValidateResponse(GetCustomerResponseDto)
  async customer(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: IdDto,
  ): Promise<GetCustomerResponseDto> {
    const customer = await this.customerService.findOne(
      ctx,
      ctx.data.userId,
      param.id,
    );

    return {
      message: SUCCESS.EntityFetched('Customer'),
      data: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        createdBy: {
          id: customer.createdBy.id,
          name: customer.createdBy.unwrap().fullName,
        },
        sites: customer.sites.map((s) => ({
          id: s.id,
          address: s.location.address,
          name: s.title,
        })),
      },
    };
  }

  /**
   * Create a customer.
   */
  @Post('')
  @Require('admin')
  @ValidateResponse(MessageResponseWithIdDataDto)
  async create(
    @Ctx('user') ctx: UserRequestContext,
    @Body() body: CreateCustomerRequestDto,
  ): Promise<MessageResponseWithIdDataDto> {
    const customer = await this.customerService.create(
      ctx,
      ctx.data.userId,
      body,
    );

    return {
      message: SUCCESS.EntityCreated('Customer'),
      data: {
        id: customer.id,
      },
    };
  }

  /**
   * Update a customer
   */
  @Patch(':id')
  @Require('admin')
  @ValidateResponse(MessageResponseWithIdDataDto)
  async update(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: IdDto,
    @Body() data: UpdateCustomerRequestDto,
  ): Promise<MessageResponseWithIdDataDto> {
    const customer = await this.customerService.update(ctx, param.id, data);

    return {
      message: SUCCESS.EntityUpdated('Customer'),
      data: {
        id: customer.id,
      },
    };
  }

  /**
   * Delete a customer
   */
  @Delete(':id')
  @Require('admin')
  @ValidateResponse(MessageResponseDto)
  async delete(
    @Ctx('user') ctx: UserRequestContext,
    @Param() param: IdDto,
  ): Promise<MessageResponseDto> {
    await this.customerService.remove(ctx, param.id);

    return {
      message: SUCCESS.EntityDeleted('Customer'),
    };
  }
}
