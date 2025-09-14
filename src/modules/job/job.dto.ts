import { EnumProperty, NestedDto } from '@/common/decorators';
import { AssetDto } from '@/common/dto/assset.dto';
import {
  PaginationParamDTO,
  PaginationResponseDTO,
} from '@/common/dto/pagination.dto';
import { SearchParamDTO } from '@/common/dto/searchParam.dto';
import { ScopeOfWorkStatus } from '@/entities';
import { Optional } from '@nestjs/common';
import { IntersectionType } from '@nestjs/swagger';
import {
  IsDate,
  IsDateString,
  IsNumber,
  IsString,
  IsUUID,
} from 'class-validator';

class CreateJobChecklistDto {
  @IsString()
  title: string;

  @IsString()
  @Optional()
  description?: string;

  @IsUUID(undefined, { each: true })
  sowIds: string[];
}

export class CreateJobRequestDto {
  @IsString()
  title: string;

  @IsString()
  @Optional()
  description?: string;

  @IsString()
  siteId: string;

  @IsDate()
  startAt: Date;

  @NestedDto(CreateJobChecklistDto)
  checklist: CreateJobChecklistDto;

  @IsUUID()
  clientId: string;
}

export class ListJobQuery extends IntersectionType(
  PaginationParamDTO,
  SearchParamDTO,
) {}

export class GetJobChecklistScopeOfWorkDto {
  @IsUUID()
  id!: string;

  @IsString()
  name!: string;

  @IsString()
  @Optional()
  description?: string;
}

export class GetJobChecklistSowDto {
  @IsUUID()
  id!: string;

  @IsString()
  name!: string;

  @IsString()
  @Optional()
  description: string | null;

  @EnumProperty(ScopeOfWorkStatus)
  status!: ScopeOfWorkStatus;

  @NestedDto(AssetDto, { isArray: true })
  assets: AssetDto[];
}

export class GetJobChecklistDto {
  @IsUUID()
  id!: string;

  @IsString()
  name!: string;

  @NestedDto(GetJobChecklistSowDto, { isArray: true })
  checklistSows!: GetJobChecklistSowDto[];
}

class GetJobSiteDto {
  @IsUUID()
  id!: string;

  @IsString()
  address!: string;

  @IsString()
  city!: string;
}

export class GetJobDto {
  @IsUUID()
  id!: string;

  @IsString()
  title!: string;

  @IsString()
  @Optional()
  description: string | null;

  @IsNumber()
  jobNumber!: number;

  @IsDateString()
  startAt: string | null;

  @IsDateString()
  createdAt!: string;

  @NestedDto(GetJobSiteDto, { optional: true })
  site?: GetJobSiteDto | null;

  @NestedDto(GetJobChecklistDto)
  checklist!: GetJobChecklistDto;
}

export class GetJobResponseDto {
  @IsString()
  message!: string;

  @NestedDto(GetJobDto)
  data!: GetJobDto;
}

export class ListJobDto {
  @IsUUID()
  id!: string;

  @IsString()
  title!: string;

  @IsString()
  @Optional()
  description: string | null;

  @IsNumber()
  jobNumber!: number;

  @IsDateString()
  startAt: string | null;

  @IsDateString()
  createdAt!: string;

  @NestedDto(GetJobSiteDto, { optional: true })
  site?: GetJobSiteDto | null;
}

export class ListJobResponseDto {
  @IsString()
  message!: string;

  @NestedDto(ListJobDto, { isArray: true })
  data!: ListJobDto[];

  @NestedDto(PaginationResponseDTO)
  pagination!: PaginationResponseDTO;
}
