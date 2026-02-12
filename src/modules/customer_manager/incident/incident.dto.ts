import { EnumProperty, NestedDto } from '@/common/decorators';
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

export class ManagerListIncidentQueryDto extends IntersectionType(
  SearchParamDTO,
  PaginationParamDTO,
) {}

class ManagerGetIncidentSiteDto {
  @IsUUID()
  id: string;

  @IsString()
  title: string;

  @IsString()
  address: string;
}

class ManagerGetIncidentDto {
  @IsUUID()
  id: string;

  @IsString()
  title: string;

  @EnumProperty(IncidentType)
  type: IncidentType;

  @EnumProperty(IncidentPriority)
  priority: IncidentPriority;

  @EnumProperty(IncidentStatus)
  status: IncidentStatus;

  @IsString()
  description: string | null;

  @NestedDto(ManagerGetIncidentSiteDto)
  site: ManagerGetIncidentSiteDto;

  @NestedDto(IdNameDto, { optional: true })
  reportedBy: IdNameDto | null;

  @IsDate()
  createdAt: Date;
}

export class ManagerListIncidentResponseDto {
  @IsString()
  message: string;

  @NestedDto(ManagerGetIncidentDto, { isArray: true })
  data: ManagerGetIncidentDto[];

  @NestedDto(PaginationResponseDto)
  pagination: PaginationResponseDto;
}

export class GetIncidentResponseDto {
  @IsString()
  message: string;

  @NestedDto(ManagerGetIncidentDto)
  data: ManagerGetIncidentDto;
}
