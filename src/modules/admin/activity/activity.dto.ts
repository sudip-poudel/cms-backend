import { NestedDto, Optional } from '@/common/decorators';
import { DateFilterDto } from '@/common/dto/dateFilter.dto';
import { IdNameDto } from '@/common/dto/idName.dto';
import {
  PaginationParamDTO,
  PaginationResponseDto,
} from '@/common/dto/pagination.dto';
import { SearchParamDTO } from '@/common/dto/searchParam.dto';
import { ActivityDiff } from '@/entities/activity.entity';
import { TActivity } from '@/entities/types';
import { IntersectionType } from '@nestjs/swagger';
import { IsArray, IsDate, IsIn, IsString, IsUUID } from 'class-validator';

const ACTIVITY_TYPES: TActivity[] = [
  'jobCreated',
  'jobUpdated',
  'jobAssigned',
  'jobDeleted',
  'customerCreated',
  'customerUpdated',
  'customerDeleted',
  'siteCreated',
  'siteUpdated',
  'siteDeleted',
  'incidentCreated',
  'incidentUpdated',
  'incidentDeleted',
  'managerCreated',
  'managerUpdated',
  'managerDeleted',
  'cleanerCreated',
  'cleanerUpdated',
  'cleanerDeleted',
  'customerUserCreated',
  'customerUserUpdated',
  'customerUserDeleted',
  'userDeleted',
];

export class ListActivityQueryDto extends IntersectionType(
  PaginationParamDTO,
  SearchParamDTO,
  DateFilterDto,
) {
  @IsIn(ACTIVITY_TYPES, { each: true })
  @Optional()
  type?: TActivity[];

  @IsUUID()
  @Optional()
  customerId?: string;

  @IsUUID()
  @Optional()
  siteId?: string;

  @IsUUID()
  @Optional()
  jobId?: string;

  @IsUUID()
  @Optional()
  userId?: string;
}

class ActivityDiffDto {
  @IsString()
  key: string;

  @IsString()
  from: any;

  @IsString()
  to: any;
}

class ListActivityDto {
  @IsUUID()
  id: string;

  @IsString()
  title: string;

  @IsString()
  type: TActivity;

  @IsString()
  description: string;

  @NestedDto(ActivityDiffDto, { isArray: true })
  diff: ActivityDiff[];

  @NestedDto(IdNameDto, { optional: true })
  user: IdNameDto | null;

  @NestedDto(IdNameDto, { optional: true })
  customer: IdNameDto | null;

  @IsDate()
  createdAt: Date;
}

export class ListActivityResponseDto {
  @IsString()
  message: string;

  @NestedDto(ListActivityDto, { isArray: true })
  data: ListActivityDto[];

  @NestedDto(PaginationResponseDto)
  pagination: PaginationResponseDto;
}
