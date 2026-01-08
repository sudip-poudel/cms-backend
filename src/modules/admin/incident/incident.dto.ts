import { EnumProperty, NestedDto } from '@/common/decorators';
import { DateFilterDto } from '@/common/dto/dateFilter.dto';
import { IdNameDto } from '@/common/dto/idName.dto';
import {
  PaginationParamDTO,
  PaginationResponseDto,
} from '@/common/dto/pagination.dto';
import { SearchParamDTO } from '@/common/dto/searchParam.dto';
import {
  IncidentPriority,
  IncidentStatus,
  IncidentType,
} from '@/entities/types';
import { IntersectionType } from '@nestjs/swagger';
import { IsDate, IsString, IsUUID } from 'class-validator';

export class AdminListIncidentQueryDto extends IntersectionType(
  SearchParamDTO,
  PaginationParamDTO,
  DateFilterDto,
) {}

class AdminGetIncidentSiteDto {
  @IsUUID()
  id: string;

  @IsString()
  title: string;

  @IsString()
  address: string;
}

class AdminGetIncidentDto {
  @IsUUID()
  id: string;

  @IsString()
  title: string;

  @IsString()
  description: string | null;

  @EnumProperty(IncidentType)
  type: IncidentType;

  @EnumProperty(IncidentPriority)
  priority: IncidentPriority;

  @EnumProperty(IncidentStatus)
  status: IncidentStatus;

  @NestedDto(AdminGetIncidentSiteDto)
  site: AdminGetIncidentSiteDto;

  @NestedDto(IdNameDto, { optional: true })
  reportedBy: IdNameDto | null;

  @IsDate()
  createdAt: Date;
}

export class AdminListIncidentResponseDto {
  @IsString()
  message: string;

  @NestedDto(AdminGetIncidentDto, { isArray: true })
  data: AdminGetIncidentDto[];

  @NestedDto(PaginationResponseDto)
  pagination: PaginationResponseDto;
}

export class GetIncidentResponseDto {
  @IsString()
  message: string;

  @NestedDto(AdminGetIncidentDto)
  data: AdminGetIncidentDto;
}

export class AdminUpdateIncidentRequestDto {
  @EnumProperty(IncidentStatus)
  status: IncidentStatus;

  @EnumProperty(IncidentPriority)
  priority: IncidentPriority;

  @IsString()
  description: string | null;
}
