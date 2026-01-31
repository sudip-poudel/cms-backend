import { EnumProperty, NestedDto } from '@/common/decorators';
import { AssetDto } from '@/common/dto/assset.dto';
import { IdDto } from '@/common/dto/idName.dto';
import { UserRole } from '@/entities/types';
import { PermissionAction, PermissionResource } from '@/types/permission';
import { IsString, IsUUID } from 'class-validator';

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
}

class LoginUserUserDto {
  @IsUUID()
  id: string;

  @IsString()
  fullName: string;

  @IsString()
  oneSignalId: string;

  @EnumProperty(UserRole)
  role: UserRole;

  @IsString()
  email: string;
}

export class LoginUserDto {
  @IsString()
  token: string;

  @NestedDto(LoginUserUserDto)
  user: LoginUserUserDto;
}

export class LoginUserResponseDto {
  @IsString()
  message: string;

  @NestedDto(LoginUserDto)
  data: LoginUserDto;
}

// class GetMeStaffDto {
//   @IsString()
//   id: string;
//
//   @NestedDto(PermissionDTO, { isArray: true })
//   permissions: Permission[];
// }

class GetMeDto {
  @IsString()
  id: string;

  @IsString()
  fullName: string;

  @IsString()
  oneSignalId: string;

  @IsString()
  email: string;

  @NestedDto(IdDto, { optional: true })
  cleaner: IdDto | null;

  @EnumProperty(UserRole)
  role: UserRole;

  @NestedDto(IdDto, { optional: true })
  manager: IdDto | null;

  @NestedDto(IdDto, { optional: true })
  customerUser: IdDto | null;

  @NestedDto(AssetDto, { optional: true })
  image: AssetDto | null;
}

export class GetMeResponseDto {
  @IsString()
  message: string;

  @NestedDto(GetMeDto)
  data: GetMeDto;
}

export class VerrifyOtpDto {
  @IsString()
  otp: string;

  @IsString()
  email: string;
}
class LoginManagerManagerDto {
  @IsUUID()
  id: string;

  @IsString()
  fullName: string;

  @IsString()
  oneSignalId: string;

  @IsString()
  email: string;

  @IsUUID()
  customerId: string;
}

class LoginManagerDto {
  @IsString()
  token: string;

  @NestedDto(LoginManagerManagerDto)
  user: LoginManagerManagerDto;
}

export class LoginManagerResponseDto {
  @IsString()
  message: string;

  @NestedDto(LoginManagerDto)
  data: LoginManagerDto;
}
