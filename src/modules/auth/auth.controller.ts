import { Body, Controller, Get, Post, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import {
  GetMeResponseDto,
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
  @Require('admin', 'cleaner', 'manager', 'customer')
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
        role: user.role,
        email: user.email,
        cleaner: user.cleaner ? { id: user.cleaner.unwrap().id } : null,
        customerUser: user.customerUser
          ? { id: user.customerUser.unwrap().id }
          : null,
        manager: user.manager ? { id: user.manager.unwrap().id } : null,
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

  @Post('login')
  @IsPublic()
  @ValidateResponse(MessageResponseDto)
  async login(@Body() data: LoginUserRequestDto): Promise<MessageResponseDto> {
    await this.authService.login(data);

    return {
      message: SUCCESS.OtpSent(),
    };
  }

  @Post('verify-otp')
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
          role: user.role,
          fullName: user.fullName,
          oneSignalId,
          email: user.email,
        },
      },
    };
  }
}
