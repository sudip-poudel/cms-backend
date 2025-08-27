import { EnumProperty } from '@/common/decorators';
import { AuthMode } from '@/entities';
import { Optional } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateManagerDto {
  @IsString()
  @ApiProperty()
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

export class CreateGeneralDto {
  @IsString()
  @ApiProperty()
  email: string;

  @IsString()
  fullName: string;

  @IsString()
  password: string;

  @EnumProperty(AuthMode)
  authMode: AuthMode;
}

export class UpdateGeneralDto {
  @IsString()
  @Optional()
  fullName: string;

  @IsString()
  @Optional()
  password: string;
}
