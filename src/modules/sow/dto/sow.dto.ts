import { NestedDto, Optional } from '@/common/decorators';
import { IdNameDto } from '@/common/dto/idName.dto';
import {
  PaginationParamDTO,
  PaginationResponseDTO,
} from '@/common/dto/pagination.dto';
import { SearchParamDTO } from '@/common/dto/searchParam.dto';
import { IntersectionType } from '@nestjs/swagger';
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

  @NestedDto(PaginationResponseDTO)
  pagination: PaginationResponseDTO;
}
