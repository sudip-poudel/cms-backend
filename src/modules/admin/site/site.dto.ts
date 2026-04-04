import { NestedDto, Optional } from '@/common/decorators';
import { DateFilterDto } from '@/common/dto/dateFilter.dto';
import { IdNameDto } from '@/common/dto/idName.dto';
import { LocationDto } from '@/common/dto/location.dto';
import {
  PaginationParamDTO,
  PaginationResponseDto,
} from '@/common/dto/pagination.dto';
import { SearchParamDTO } from '@/common/dto/searchParam.dto';
import { IntersectionType, PartialType } from '@nestjs/swagger';
import { IsIn, IsNumber, IsString, IsUUID } from 'class-validator';

class CreateSiteLocationDto {
  @IsString()
  @Optional()
  postcode?: string;

  @IsString()
  @Optional()
  placeId?: string;

  @IsString()
  address: string;

  @IsNumber()
  @Optional()
  tolerableRadius?: number;

  @IsNumber()
  latitude: number;

  @IsNumber()
  longitude: number;
}

export class SiteIdDto {
  @IsUUID()
  siteId: string;
}

export class CreateSiteRequestDto {
  @IsString()
  title: string;

  @IsUUID()
  clientId: string;

  @IsString()
  @Optional()
  description?: string;

  @NestedDto(CreateSiteLocationDto)
  location: CreateSiteLocationDto;
}

export class ListSiteQueryDto extends IntersectionType(
  PaginationParamDTO,
  SearchParamDTO,
  DateFilterDto,
) {
  @IsUUID()
  @Optional()
  clientId?: string;
}

export class UpdateSiteLocationDto extends IntersectionType(
  PartialType(CreateSiteLocationDto),
) {}

export class UpdateSiteRequestDto {
  @IsString()
  @Optional()
  title?: string;

  @IsString()
  @Optional()
  description?: string;

  @IsUUID(undefined, { each: true })
  @Optional()
  cleanerIds?: string[];

  @IsUUID(undefined, { each: true })
  @Optional()
  managerIds?: string[];

  @IsUUID(undefined, { each: true })
  @Optional()
  customerUserIds?: string[];

  @NestedDto(UpdateSiteLocationDto, { optional: true })
  location?: UpdateSiteLocationDto;
}

class ListSiteDto {
  @IsString()
  id: string;

  @IsString()
  title: string;

  @IsString()
  description: string | null;

  @NestedDto(LocationDto)
  location: LocationDto;

  @NestedDto(IdNameDto, { optional: true })
  customer: IdNameDto;

  @NestedDto(IdNameDto, { optional: true })
  createdBy: IdNameDto | null;
}

export class ListSiteResponseDto {
  @IsString()
  message: string;

  @NestedDto(ListSiteDto, { isArray: true })
  data: ListSiteDto[];

  @NestedDto(PaginationResponseDto)
  pagination: PaginationResponseDto;
}

class GetSiteDto {
  @IsString()
  id: string;

  @IsString()
  title: string;

  @IsString()
  description: string | null;

  @NestedDto(LocationDto)
  location: LocationDto;

  @NestedDto(IdNameDto, { isArray: true })
  siteCleaners: IdNameDto[];

  @NestedDto(IdNameDto, { isArray: true })
  siteManagers: IdNameDto[];

  @NestedDto(IdNameDto, { optional: true })
  customer: IdNameDto;

  @NestedDto(IdNameDto, { optional: true })
  createdBy: IdNameDto | null;
}

export class GetSiteResponseDto {
  @IsString()
  message: string;

  @NestedDto(GetSiteDto)
  data: GetSiteDto;
}

export class ListSiteCleanersQueryDto extends IntersectionType(
  PaginationParamDTO,
) {}

class ListSiteCleanersDto {
  @IsString()
  id: string;

  @IsString()
  name: string;

  @IsUUID()
  userId: string;
}

export class ListSiteCleanersResponseDto {
  @IsString()
  message: string;

  @NestedDto(ListSiteCleanersDto, { isArray: true })
  data: ListSiteCleanersDto[];

  @NestedDto(PaginationResponseDto)
  pagination: PaginationResponseDto;
}

export class GenerateQrTokenRequestDto {
  @IsIn(['site', 'customer'])
  entityType: 'site' | 'customer';

  @IsUUID()
  entityId: string;
}

class GenerateQrTokenDto {
  @IsString()
  token: string;
}

export class GenerateQrTokenResponseDto {
  @IsString()
  message: string;

  @NestedDto(GenerateQrTokenDto)
  data: GenerateQrTokenDto;
}
