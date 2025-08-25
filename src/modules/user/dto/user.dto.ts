import { EnumProperty } from '@/common/decorators';
import { AuthMode } from '@/entities';
import { Optional } from '@nestjs/common';
import { IsString } from 'class-validator';

export class CreateManagerDto {
  @IsString()
  email: string;

  @IsString()
  fullName: string;

  @IsString()
  password: string;

  @EnumProperty(AuthMode)
  authMode: AuthMode;
}

export class UpdateManagerDto {
  @IsString()
  @Optional()
  fullName: string;

  @IsString()
  @Optional()
  password: string;
}
