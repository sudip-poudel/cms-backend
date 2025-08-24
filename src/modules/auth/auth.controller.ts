import { Body, Controller, Post, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginUserRequestDto, LoginUserResponseDto } from './auth.dto';
import { attachTokenResponse } from '@/common/utils/attachToken';
import { Response } from 'express';
import { IsPublic, ValidateResponse } from '@/common/decorators';
import { SUCCESS } from '@/common/constants/successResponse';
import { Require } from '@/common/decorators/requiredRole.decorator';
import { UserRole } from '@/types/common';
import { MessageResponseWithIdDataDto } from '@/common/dto/response.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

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
