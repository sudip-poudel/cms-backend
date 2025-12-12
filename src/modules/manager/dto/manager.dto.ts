import { NestedDto } from '@/common/decorators';
import { IdNameDto } from '@/common/dto/idName.dto';
import { LocationDto } from '@/common/dto/location.dto';
import {
  PaginationParamDTO,
  PaginationResponseDto,
} from '@/common/dto/pagination.dto';
import { SearchParamDTO } from '@/common/dto/searchParam.dto';
import { IntersectionType } from '@nestjs/swagger';
import { IsNumber, IsString } from 'class-validator';

class DashboardSummaryDto {
  @IsNumber()
  pending: number;

  @IsNumber()
  completed: number;

  @IsNumber()
  upcomming: number;

  @IsNumber()
  cancelled: number;
}

export class DashboardSummaryResponseDto {
  @IsString()
  message: string;

  @NestedDto(DashboardSummaryDto)
  data: DashboardSummaryDto;
}

export class ListManagerSitesQueryDto extends IntersectionType(
  PaginationParamDTO,
  SearchParamDTO,
) {}

class ManagerListSiteDto {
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

export class ManagerListSiteResponseDto {
  @IsString()
  message: string;

  @NestedDto(ManagerListSiteDto, { isArray: true })
  data: ManagerListSiteDto[];

  @NestedDto(PaginationResponseDto)
  pagination: PaginationResponseDto;
}

class ManagerGetSiteDto {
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

export class ManagerGetSiteResponseDto {
  @IsString()
  message: string;

  @NestedDto(ManagerGetSiteDto)
  data: ManagerGetSiteDto;
}
