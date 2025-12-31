import { NestedDto, Optional } from '@/common/decorators';
import { DateFilterDto } from '@/common/dto/dateFilter.dto';
import { IdNameDto } from '@/common/dto/idName.dto';
import {
  PaginationParamDTO,
  PaginationResponseDto,
} from '@/common/dto/pagination.dto';
import { SearchParamDTO } from '@/common/dto/searchParam.dto';
import { IntersectionType, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsDateString, IsString } from 'class-validator';

export class CreateCustomerRequestDto {
  @IsString()
  name: string;

  @IsString()
  email?: string;
}

export class ListCustomersQueryDto extends IntersectionType(
  PaginationParamDTO,
  SearchParamDTO,
  DateFilterDto,
) {}

export class UpdateCustomerRequestDto extends PartialType(
  CreateCustomerRequestDto,
) {}

class ListCustomerDto {
  @IsString()
  id: string;

  @IsString()
  name: string;

  @NestedDto(IdNameDto)
  createdBy: IdNameDto;

  @IsString()
  @Optional()
  email: string | null;
}

export class ListCustomerResponseDto {
  @IsString()
  message: string;

  @NestedDto(ListCustomerDto, { isArray: true })
  data: ListCustomerDto[];

  @NestedDto(PaginationResponseDto)
  pagination: PaginationResponseDto;
}

class GetCustomerSiteDto extends IntersectionType(IdNameDto) {
  @IsString()
  address: string;
}

class GetCustomerDto {
  @IsString()
  id: string;

  @IsString()
  name: string;

  @IsString()
  @Optional()
  email: string | null;

  @NestedDto(IdNameDto)
  createdBy: IdNameDto;

  @NestedDto(GetCustomerSiteDto, { isArray: true })
  sites: GetCustomerSiteDto[];
}

export class GetCustomerResponseDto {
  @IsString()
  message: string;

  @NestedDto(GetCustomerDto)
  data: GetCustomerDto;
}
