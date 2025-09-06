import { NestedDto } from '@/common/decorators';
import { PaginationParamDTO } from '@/common/dto/pagination.dto';
import { SearchParamDTO } from '@/common/dto/searchParam.dto';
import { Optional } from '@nestjs/common';
import { IntersectionType, PartialType } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';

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

  @IsString()
  @Optional()
  latitude?: string;

  @IsString()
  @Optional()
  longitude?: string;

  @IsString()
  @Optional()
  lineTwo?: string | null;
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
) {}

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

  @NestedDto(UpdateSiteLocationDto, { optional: true })
  location?: UpdateSiteLocationDto;
}
