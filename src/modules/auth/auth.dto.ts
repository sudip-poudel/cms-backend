import { EnumProperty, NestedDto } from '@/common/decorators';
import {
  Permission,
  PermissionAction,
  PermissionResource,
} from '@/types/permission';
import { IsString } from 'class-validator';

export enum LoginFor {
  ADMIN = 'admin',
  MANAGER = 'manager',
  GENERAL = 'general',
}

export class PermissionDTO {
  @EnumProperty(PermissionResource)
  resource: PermissionResource;

  @EnumProperty(PermissionAction, { each: true })
  action: PermissionAction[];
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

class GetMeStaffDto {
  @IsString()
  id: string;

  @NestedDto(PermissionDTO, { isArray: true })
  permissions: Permission[];
}

class GetMeDto {
  @IsString()
  id: string;

  @IsString()
  fullName: string;

  @IsString()
  email: string;

  @NestedDto(GetMeStaffDto, { isArray: true })
  staff: GetMeStaffDto[];
}

export class GetMeResponseDto {
  @IsString()
  message: string;

  @NestedDto(GetMeDto)
  data: GetMeDto;
}
