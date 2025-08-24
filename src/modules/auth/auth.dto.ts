import { EnumProperty, NestedDto } from '@/common/decorators';
import { IsString } from 'class-validator';

export enum LoginFor {
  ADMIN = 'admin',
  MANAGER = 'manager',
  GENERAL = 'general',
}

export class LoginUserRequestDto {
  @IsString()
  email: string;

  @IsString()
  password: string;

  @EnumProperty(LoginFor)
  loginFor: LoginFor;
}

export class LoginUserDto {
  @IsString()
  token: string;
}

export class LoginUserResponseDto {
  @IsString()
  message: string;

  @NestedDto(LoginUserDto)
  data: LoginUserDto;
}
