import { NestedDto, Optional } from '@/common/decorators';
import { IdNameDto } from '@/common/dto/idName.dto';
import {
  PaginationParamDTO,
  PaginationResponseDto,
} from '@/common/dto/pagination.dto';
import { SearchParamDTO } from '@/common/dto/searchParam.dto';
import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { IsDate, IsString, IsUUID } from 'class-validator';

export class ListIncidentQueryDto extends IntersectionType(
  SearchParamDTO,
  PaginationParamDTO,
) {}

export class CreateIncidentReportRequestDTO {
  @IsString()
  title: string;

  @IsString()
  @Optional()
  description?: string;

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

class GetIncidentDto {
  @IsUUID()
  id: string;

  @IsString()
  title: string;

  @IsString()
  description: string | null;

  @NestedDto(IdNameDto, { optional: true })
  reportedBy: IdNameDto | null;

  @IsDate()
  createdAt: Date;
}

export class ListIncidentResponseDto {
  @IsString()
  message: string;

  @NestedDto(GetIncidentDto)
  data: GetIncidentDto[];

  @NestedDto(PaginationResponseDto)
  pagination: PaginationResponseDto;
}

export class GetIncidentResponseDto {
  @IsString()
  message: string;

  @NestedDto(GetIncidentDto)
  data: GetIncidentDto;
}
