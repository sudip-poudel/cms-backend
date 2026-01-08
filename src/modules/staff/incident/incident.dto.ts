import { EnumProperty, NestedDto, Optional } from '@/common/decorators';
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
import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { IsDate, IsString, IsUUID } from 'class-validator';

export class ListIncidentQueryDto extends IntersectionType(
  SearchParamDTO,
  PaginationParamDTO,
) {}

export class StaffCreateIncidentReportRequestDTO {
  @IsString()
  title: string;

  @IsString()
  @Optional()
  description?: string;

  @EnumProperty(IncidentType)
  @Optional()
  type?: IncidentType;

  @EnumProperty(IncidentPriority)
  @Optional()
  priority?: IncidentPriority;

  @IsUUID()
  siteId: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    isArray: true,
    required: false,
  })
  @Optional()
  attachments?: Express.Multer.File[];
}

class StaffGetIncidentSiteDto {
  @IsUUID()
  id: string;

  @IsString()
  title: string;

  @IsString()
  address: string;
}

class StaffGetIncidentDto {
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

  @NestedDto(IdNameDto, { optional: true })
  reportedBy: IdNameDto | null;

  @NestedDto(StaffGetIncidentSiteDto)
  site: StaffGetIncidentSiteDto;

  @IsDate()
  createdAt: Date;
}

export class StaffListIncidentResponseDto {
  @IsString()
  message: string;

  @NestedDto(StaffGetIncidentDto, { isArray: true })
  data: StaffGetIncidentDto[];

  @NestedDto(PaginationResponseDto)
  pagination: PaginationResponseDto;
}

export class StaffGetIncidentResponseDto {
  @IsString()
  message: string;

  @NestedDto(StaffGetIncidentDto)
  data: StaffGetIncidentDto;
}
