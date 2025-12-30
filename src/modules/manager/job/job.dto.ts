import { FormDataProperty, NestedDto, Optional } from '@/common/decorators';
import { LocationDto } from '@/common/dto/location.dto';
import {
  PaginationParamDTO,
  PaginationResponseDto,
} from '@/common/dto/pagination.dto';
import { SearchParamDTO } from '@/common/dto/searchParam.dto';
import { IntersectionType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDate,
  IsDateString,
  IsString,
  IsUUID,
} from 'class-validator';

class ManagerGenerateQrTokenDto {
  @IsString()
  token: string;
}

export class ManagerGenerateQrTokenResponseDto {
  @IsString()
  message: string;

  @NestedDto(ManagerGenerateQrTokenDto)
  data: ManagerGenerateQrTokenDto;
}

export class ManagerListJobRequestQueryDto extends IntersectionType(
  PaginationParamDTO,
  SearchParamDTO,
) {
  @FormDataProperty('boolean')
  @IsBoolean()
  @Optional()
  isApproved?: boolean;
}

export class JobRequestDto {
  @IsString()
  title: string;

  @IsString()
  @Optional()
  description: string;

  @IsDateString()
  startAt: string;

  @IsUUID()
  siteId: string;
}

class ManagerListJobRequestsSiteDto {
  @IsUUID()
  id: string;

  @IsString()
  title: string;

  @NestedDto(LocationDto)
  location: LocationDto;
}

class ManagerListJobRequestsDto {
  @IsString()
  id: string;

  @IsString()
  title: string;

  @IsString()
  @Optional()
  description: string | null;

  @IsDate()
  startAt: Date;

  @NestedDto(ManagerListJobRequestsSiteDto)
  site: ManagerListJobRequestsSiteDto;
}

export class ManagerListJobRequestResponseDto {
  @IsString()
  message: string;

  @NestedDto(ManagerListJobRequestsDto, { isArray: true })
  data: ManagerListJobRequestsDto[];

  @NestedDto(PaginationResponseDto)
  pagination: PaginationResponseDto;
}
