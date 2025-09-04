import { NestedDto, Optional } from '@/common/decorators';
import {
  PaginationParamDTO,
  PaginationResponseDTO,
} from '@/common/dto/pagination.dto';
import { SearchParamDTO } from '@/common/dto/searchParam.dto';
import { IntersectionType, PartialType } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';

export class CreateScopeOfWorkGroupRequestDto {
  @IsString()
  title: string;

  @IsString()
  @Optional()
  description?: string;
}

class ListSOWGroupDto {
  @IsUUID()
  id: string;

  @IsString()
  title: string;

  @IsString()
  @Optional()
  description: string | null;
}

export class ListSOWGroupResponseDto {
  @IsString()
  message: string;

  @NestedDto(ListSOWGroupDto, { isArray: true })
  data: ListSOWGroupDto[];

  @NestedDto(PaginationResponseDTO)
  pagination: PaginationResponseDTO;
}

export class UpdateSowGroupRequestDto extends PartialType(
  CreateScopeOfWorkGroupRequestDto,
) {}

export class ListSOWGroupQueryDto extends IntersectionType(
  PaginationParamDTO,
  SearchParamDTO,
) {}
