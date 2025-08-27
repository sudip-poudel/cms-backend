import { Body, Controller, Get, Post, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import {
  GetMeResponseDto,
  LoginUserRequestDto,
  LoginUserResponseDto,
} from './auth.dto';
import { attachTokenResponse } from '@/common/utils/attachToken';
import { Response } from 'express';
import { IsPublic, ValidateResponse } from '@/common/decorators';
import { SUCCESS } from '@/common/constants/successResponse';
import { Ctx, UserRequstContext } from '@/common/decorators/ctx.decorator';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { PermissionAction, PermissionResource } from '@/types/permission';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('me')
  @Require(
    {
      recource: PermissionResource.MANAGER,
      action: PermissionAction.VIEW,
    },
    {
      recource: PermissionResource.ADMIN,
      action: PermissionAction.VIEW,
    },
    {
      recource: PermissionResource.GENERAL,
      action: PermissionAction.VIEW,
    },
  )
  async getMe(@Ctx('user') ctx: UserRequstContext): Promise<GetMeResponseDto> {
    const user = await this.authService.getMe(ctx.data.userId);

    return {
      message: SUCCESS.EntityCreated('User'),
      data: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        staff: user.staffs.map((s) => ({
          id: s.id,
          permissions: s.permissions,
        })),
      },
    };
  }

  @Post('login')
  @IsPublic()
  @ValidateResponse(LoginUserResponseDto)
  async login(
    @Body() data: LoginUserRequestDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<LoginUserResponseDto> {
    const login = await this.authService.login(data);
    attachTokenResponse(res, login.token);

    return {
      message: SUCCESS.LoginSuccessful(),
      data: {
        token: login.token,
      },
    };
  }
}
