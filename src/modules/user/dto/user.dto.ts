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

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
  })
  photo?: Express.Multer.File;
}

export class UpdateManagerDto {
  @IsString()
  @Optional()
  fullName: string;

  @IsString()
  @Optional()
  password: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
  })
  @Optional()
  photo?: Express.Multer.File;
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
