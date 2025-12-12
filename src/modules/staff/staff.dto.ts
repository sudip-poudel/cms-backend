import { NestedDto } from '@/common/decorators';
import { IdNameDto } from '@/common/dto/idName.dto';
import { LocationDto } from '@/common/dto/location.dto';
import {
  PaginationParamDTO,
  PaginationResponseDto,
} from '@/common/dto/pagination.dto';
import { SearchParamDTO } from '@/common/dto/searchParam.dto';
import { IntersectionType } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class ListStaffSitesQueryDto extends IntersectionType(
  PaginationParamDTO,
  SearchParamDTO,
) {}

class StaffListSiteDto {
  @IsString()
  id: string;

  @IsString()
  title: string;

  @IsString()
  description: string | null;

  @NestedDto(LocationDto)
  location: LocationDto;

  @NestedDto(IdNameDto, { optional: true })
  customer: IdNameDto | null;
}

export class StaffListSiteResponseDto {
  @IsString()
  message: string;

  @NestedDto(StaffListSiteDto, { isArray: true })
  data: StaffListSiteDto[];

  @NestedDto(PaginationResponseDto)
  pagination: PaginationResponseDto;
}

class StaffGetSiteDto {
  @IsString()
  id: string;

  @IsString()
  title: string;

  @IsString()
  description: string | null;

  @NestedDto(LocationDto)
  location: LocationDto;

  @NestedDto(IdNameDto, { optional: true })
  customer: IdNameDto | null;
}

export class StaffGetSiteResponseDto {
  @IsString()
  message: string;

  @NestedDto(StaffGetSiteDto)
  data: StaffGetSiteDto;
}
