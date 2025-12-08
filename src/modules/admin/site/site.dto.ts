import { NestedDto, Optional } from '@/common/decorators';
import { IdNameDto } from '@/common/dto/idName.dto';
import {
  PaginationParamDTO,
  PaginationResponseDto,
} from '@/common/dto/pagination.dto';
import { SearchParamDTO } from '@/common/dto/searchParam.dto';
import { IntersectionType, PartialType } from '@nestjs/swagger';
import { IsNumber, IsString, IsUUID } from 'class-validator';

class CreateSiteLocationDto {
  @IsString()
  lineOne: string;

  @IsString()
  city: string;

  @IsString()
  state: string;

  @IsString()
  postcode: string;

  @IsString()
  @Optional()
  placeId?: string;

  @IsNumber()
  latitude: number;

  @IsNumber()
  longitude: number;

  @IsString()
  @Optional()
  lineTwo?: string;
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

  @NestedDto(UpdateSiteLocationDto, { optional: true })
  location?: UpdateSiteLocationDto;
}

class ListSiteLocationDto {
  @IsUUID()
  id: string;

  @IsString()
  lineOne: string;

  @IsString()
  city: string;

  @IsString()
  state: string;
}

class GetSiteLocationDto {
  @IsUUID()
  id: string;

  @IsString()
  lineOne: string;

  @IsString()
  city: string;

  @IsString()
  state: string;

  @IsString()
  postcode: string;

  @IsString()
  @Optional()
  placeId?: string;

  @IsNumber()
  latitude: number;

  @IsNumber()
  longitude: number;

  @IsString()
  @Optional()
  lineTwo?: string | null;
}

class ListSiteDto {
  @IsString()
  id: string;

  @IsString()
  title: string;

  @IsString()
  description: string | null;

  @NestedDto(ListSiteLocationDto)
  location: ListSiteLocationDto;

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

  @NestedDto(GetSiteLocationDto)
  location: GetSiteLocationDto;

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
