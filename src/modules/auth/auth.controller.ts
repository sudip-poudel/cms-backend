import { Body, Controller, Get, Post, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import {
  GetMeResponseDto,
  LoginManagerResponseDto,
  LoginUserRequestDto,
  LoginUserResponseDto,
  VerrifyOtpDto,
} from './auth.dto';
import { attachTokenResponse } from '@/common/utils/attachToken';
import { Response } from 'express';
import { IsPublic, ValidateResponse } from '@/common/decorators';
import { SUCCESS } from '@/common/constants/successResponse';
import { Ctx, UserRequestContext } from '@/common/decorators/ctx.decorator';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { MessageResponseDto } from '@/common/dto/response.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('user/me')
  @Require('admin', 'staff')
  async getMeUser(
    @Ctx('user') ctx: UserRequestContext,
  ): Promise<GetMeResponseDto> {
    const { user, oneSignalId } = await this.authService.getMe(ctx.data.userId);

    return {
      message: SUCCESS.EntityFetched('User'),
      data: {
        id: user.id,
        oneSignalId,
        fullName: user.fullName,
        email: user.email,
        image: user.image
          ? {
              id: user.image.id,
              url: user.image.$.url,
              name: user.image.$.name,
            }
          : null,
      },
    };
  }

  @Get('customer/me')
  @Require('customer')
  async getMeCustomer(
    @Ctx('customer') ctx: UserRequestContext,
  ): Promise<GetMeResponseDto> {
    const { user, oneSignalId } = await this.authService.getMeCustomer(
      ctx.data.userId,
    );

    return {
      message: SUCCESS.EntityFetched('Customer'),
      data: {
        id: user.id,
        fullName: user.fullName,
        oneSignalId,
        email: user.email,
        image: user.image
          ? {
              id: user.image.id,
              url: user.image.$.url,
              name: user.image.$.name,
            }
          : null,
      },
    };
  }

  @Post('login/admin')
  @IsPublic()
  @ValidateResponse(MessageResponseDto)
  async adminLogin(
    @Body() data: LoginUserRequestDto,
  ): Promise<MessageResponseDto> {
    await this.authService.adminLogin(data);

    return {
      message: SUCCESS.OtpSent(),
    };
  }

  @Post('login/staff')
  @IsPublic()
  @ValidateResponse(MessageResponseDto)
  async staffLogin(
    @Body() data: LoginUserRequestDto,
  ): Promise<MessageResponseDto> {
    await this.authService.staffLogin(data);

    return {
      message: SUCCESS.OtpSent(),
    };
  }

  @Post('login/manager')
  @IsPublic()
  @ValidateResponse(MessageResponseDto)
  async managerLogin(
    @Body() data: LoginUserRequestDto,
  ): Promise<MessageResponseDto> {
    await this.authService.managerLogin(data);

    return {
      message: SUCCESS.OtpSent(),
    };
  }

  @Post('verify-otp/user')
  @IsPublic()
  @ValidateResponse(LoginUserResponseDto)
  async verifyUserOtp(
    @Body() data: VerrifyOtpDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<LoginUserResponseDto> {
    const { token, user, oneSignalId } = await this.authService.verifyOtp(data);
    attachTokenResponse(res, token);

    return {
      message: SUCCESS.LoginSuccessful(),
      data: {
        token,
        user: {
          id: user.id,
          fullName: user.fullName,
          oneSignalId,
          email: user.email,
        },
      },
    };
  }

  @Post('verify-otp/manager')
  @IsPublic()
  @ValidateResponse(LoginManagerResponseDto)
  async verifyManagerOtp(
    @Body() data: VerrifyOtpDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<LoginManagerResponseDto> {
    const { token, user, oneSignalId } =
      await this.authService.verifyManagerOtp(data);
    attachTokenResponse(res, token);

    return {
      message: SUCCESS.LoginSuccessful(),
      data: {
        token,
        user: {
          id: user.id,
          fullName: user.fullName,
          oneSignalId,
          email: user.email,
          customerId: user.customer.id,
        },
      },
    };
  }
}
