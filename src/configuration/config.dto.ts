import { IsIn, IsNumber, IsOptional, IsString } from 'class-validator';
import { FormDataProperty, NestedDto } from '../common/decorators';
import { Transform } from 'class-transformer';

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

class CloudinaryConfig {
  @IsString()
  cloudName: string;

  @IsString()
  apiKey: string;

  @IsString()
  apiSecret: string;
}

class MailConfigDto {
  @IsString()
  host: string;

  @FormDataProperty('number')
  @IsNumber()
  port: number;

  @IsString()
  user: string;

  @IsString()
  pass: string;

  @IsString()
  senderMail: string;
}

export class ConfigDto {
  @IsIn(['dev', 'production', 'test'])
  nodeEnv: 'dev' | 'production' | 'test';

  @NestedDto(ConfigUrlDto)
  url: ConfigUrlDto;

  @NestedDto(MailConfigDto)
  mailConfig: MailConfigDto;

  @IsString()
  jwtSecret: string;

  @IsString()
  docsPassword: string;

  @IsString()
  queueUiPassword: string;

  @Transform(({ value }) =>
    typeof value === 'string' ? parseInt(value, 10) : value,
  )
  @IsNumber()
  bcryptSalt: number;

  @IsString({ each: true })
  corsOrigin: string[];

  @NestedDto(CloudinaryConfig)
  cloudinary: CloudinaryConfig;

  @NestedDto(AdminConfigDto)
  admin: AdminConfigDto;

  @IsString()
  oneSignalAppId: string;

  @IsString()
  oneSignalApiKey: string;
}
