import { IsOptional, IsString } from 'class-validator';
import { NestedDto } from '../common/decorators';

class ConfigUrlDto {
  @IsString()
  dbUrl: string;

  @IsString()
  @IsOptional()
  redisUrl?: string;

  @IsString()
  @IsOptional()
  redisPort?: string;
}

class AdminConfigDto {
  @IsString()
  email: string;

  @IsString()
  password: string;
}

export class ConfigDto {
  @NestedDto(ConfigUrlDto)
  url: ConfigUrlDto;

  @IsString()
  jwtSecret: string;

  @IsString()
  bcryptSalt: string;

  @IsString({ each: true })
  corsOrigin: string[];

  @NestedDto(AdminConfigDto)
  admin: AdminConfigDto;
}
