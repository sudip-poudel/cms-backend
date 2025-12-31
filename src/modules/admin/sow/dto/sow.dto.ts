import { NestedDto, Optional } from '@/common/decorators';
import { DateFilterDto } from '@/common/dto/dateFilter.dto';
import { IdNameDto } from '@/common/dto/idName.dto';
import {
  PaginationParamDTO,
  PaginationResponseDto,
} from '@/common/dto/pagination.dto';
import { SearchParamDTO } from '@/common/dto/searchParam.dto';
import { IntersectionType, PartialType } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';

export class CreateScopeOfWorkRequestDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsUUID()
  @Optional()
  sowGroupId?: string;
}

export class ListSOWQueryDto extends IntersectionType(
  PaginationParamDTO,
  SearchParamDTO,
  DateFilterDto,
) {}

class ListSOWDto {
  @IsUUID()
  id: string;

  @IsString()
  title: string;

  @IsString()
  @Optional()
  description: string | null;

  @NestedDto(IdNameDto, { optional: true })
  group: IdNameDto | null;
}

export class ListSOWResponseDto {
  @IsString()
  message: string;

  @NestedDto(ListSOWDto, { isArray: true })
  data: ListSOWDto[];

  @NestedDto(PaginationResponseDto)
  pagination: PaginationResponseDto;
}

export class GetSOWResponseDto {
  @IsString()
  message: string;

  @NestedDto(ListSOWDto)
  data: ListSOWDto;
}

export class UpdateScopeOfWorkRequestDto extends PartialType(
  CreateScopeOfWorkRequestDto,
) {}
