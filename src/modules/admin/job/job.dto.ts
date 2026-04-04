import {
  EnumProperty,
  FormDataProperty,
  NestedDto,
  Optional,
} from '@/common/decorators';
import { AssetDto } from '@/common/dto/assset.dto';
import { DateFilterDto } from '@/common/dto/dateFilter.dto';
import { IdNameDto } from '@/common/dto/idName.dto';
import { LocationDto } from '@/common/dto/location.dto';
import {
  PaginationParamDTO,
  PaginationResponseDto,
} from '@/common/dto/pagination.dto';
import { SearchParamDTO } from '@/common/dto/searchParam.dto';
import { JobStatus, ScopeOfWorkStatus } from '@/entities/types';
import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDate,
  IsDateString,
  IsIn,
  IsNumber,
  IsString,
  IsUUID,
} from 'class-validator';

class CreateJobChecklistDto {
  @IsString()
  @Optional()
  remarks?: string;

  @IsUUID()
  sowId: string;
}

export class CreateJobRequestDto {
  @IsString()
  title: string;

  @IsString()
  @Optional()
  description?: string;

  @IsString()
  siteId: string;

  @IsDateString()
  startAt: Date;

  @NestedDto(CreateJobChecklistDto, { isArray: true })
  checklists: CreateJobChecklistDto[];

  @IsUUID()
  customerId: string;

  @IsUUID()
  @Optional()
  jobRequestId?: string;
}

export class ListJobQueryDto extends IntersectionType(
  PaginationParamDTO,
  SearchParamDTO,
  DateFilterDto,
) {
  @IsUUID()
  @Optional()
  staffId?: string;

  @IsUUID()
  @Optional()
  customerId?: string;

  @IsUUID()
  @Optional()
  siteId?: string;

  @FormDataProperty('json')
  @IsIn(Object.values(JobStatus), { each: true })
  @Optional()
  @ApiProperty({
    required: false,
    type: 'string',
    isArray: false,
  })
  status?: JobStatus[];
}

export class ListCustomertJobQuery extends IntersectionType(
  PaginationParamDTO,
  SearchParamDTO,
) {
  @IsUUID()
  customerId: string;

  @IsUUID()
  @Optional()
  staffId?: string;
}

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

  @EnumProperty(ScopeOfWorkStatus)
  status!: ScopeOfWorkStatus;

  @IsString()
  @Optional()
  remarks: string | null;

  @NestedDto(AssetDto, { isArray: true })
  attachments!: AssetDto[];
}

class GetJobSiteDto {
  @IsUUID()
  id!: string;

  @NestedDto(LocationDto)
  address: LocationDto;

  @IsString()
  title!: string;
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

  @EnumProperty(JobStatus)
  status!: JobStatus;

  @IsDateString()
  startAt: string | null;

  @IsDateString()
  createdAt!: string;

  @NestedDto(IdNameDto, { optional: true })
  assignedStaff!: IdNameDto | null;

  @NestedDto(GetJobSiteDto, { optional: true })
  site?: GetJobSiteDto | null;

  @NestedDto(GetJobChecklistDto, { isArray: true })
  checklists!: GetJobChecklistDto[];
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

  @EnumProperty(JobStatus)
  status!: JobStatus;

  @IsString()
  @Optional()
  description: string | null;

  @IsNumber()
  jobNumber!: number;

  @NestedDto(IdNameDto, { optional: true })
  customer!: IdNameDto | null;

  @NestedDto(IdNameDto, { optional: true })
  assignedStaff!: IdNameDto | null;

  @IsDateString()
  startAt: string | null;

  @IsDateString()
  createdAt!: string;

  @NestedDto(GetJobSiteDto, { optional: true })
  site: GetJobSiteDto | null;
}

export class ListJobResponseDto {
  @IsString()
  message!: string;

  @NestedDto(ListJobDto, { isArray: true })
  data: ListJobDto[];

  @NestedDto(PaginationResponseDto)
  pagination!: PaginationResponseDto;
}

export class StartJobRequestDto {
  @IsUUID()
  jobId!: string;

  @IsNumber()
  latitude!: number;

  @IsNumber()
  longitude!: number;

  @IsDateString()
  startedAt!: Date;

  @IsString()
  token: string;
}

export class AssignJobParamsDto {
  @IsUUID()
  jobId: string;

  @IsUUID()
  staffId: string;
}

export class AdminGetJobSummaryQueryDto extends IntersectionType(
  DateFilterDto,
) {}

class AdminGetJobSummaryDto {
  @IsNumber()
  count!: number;

  @EnumProperty(JobStatus)
  status!: JobStatus;
}

export class AdminGetJobSummaryResponseDto {
  @IsString()
  message!: string;

  @NestedDto(AdminGetJobSummaryDto, { isArray: true })
  data!: AdminGetJobSummaryDto[];
}

export class UpdateJobRequestDto {
  @IsString()
  @Optional()
  title?: string;

  @IsString()
  @Optional()
  description?: string;

  @IsDateString()
  @Optional()
  startAt?: Date;

  @EnumProperty(JobStatus)
  @Optional()
  status?: JobStatus;
}

export class AdminListJobRequestQueryDto extends IntersectionType(
  PaginationParamDTO,
  SearchParamDTO,
) {
  @IsUUID()
  @Optional()
  siteId?: string;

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

class AdminListJobRequestsSiteDto {
  @IsUUID()
  id: string;

  @IsString()
  title: string;

  @NestedDto(LocationDto)
  location: LocationDto;
}

class AdminListJobRequestsDto {
  @IsUUID()
  id: string;

  @IsString()
  title: string;

  @IsBoolean()
  isApproved: boolean;

  @IsString()
  @Optional()
  description: string | null;

  @IsDate()
  startAt: Date;

  @NestedDto(AdminListJobRequestsSiteDto)
  site: AdminListJobRequestsSiteDto;

  @NestedDto(IdNameDto)
  requestedBy: IdNameDto;
}

export class AdminListJobRequestResponseDto {
  @IsString()
  message: string;

  @NestedDto(AdminListJobRequestsDto, { isArray: true })
  data: AdminListJobRequestsDto[];

  @NestedDto(PaginationResponseDto)
  pagination: PaginationResponseDto;
}

class AdminGetJobRequestsDto {
  @IsUUID()
  id: string;

  @IsString()
  title: string;

  @IsBoolean()
  isApproved: boolean;

  @IsString()
  @Optional()
  description: string | null;

  @IsDate()
  startAt: Date;

  @NestedDto(AdminListJobRequestsSiteDto)
  site: AdminListJobRequestsSiteDto;

  @NestedDto(IdNameDto)
  requestedBy: IdNameDto;

  @NestedDto(IdNameDto)
  customer: IdNameDto;
}

export class AdminGetJobRequestResponseDto {
  @IsString()
  message: string;

  @NestedDto(AdminGetJobRequestsDto)
  data: AdminGetJobRequestsDto;
}
