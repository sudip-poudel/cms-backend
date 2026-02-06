import {
  EnumProperty,
  FormDataProperty,
  NestedDto,
  Optional,
} from '@/common/decorators';
import { AssetDto } from '@/common/dto/assset.dto';
import { DateFilterDto } from '@/common/dto/dateFilter.dto';
import { IdNameDto } from '@/common/dto/idName.dto';
import {
  PaginationParamDTO,
  PaginationResponseDto,
} from '@/common/dto/pagination.dto';
import { SearchParamDTO } from '@/common/dto/searchParam.dto';
import { ScopeOfWorkStatus } from '@/entities/types';
import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDate,
  IsDateString,
  IsString,
  IsUUID,
} from 'class-validator';

export class CreateCustomerUserRequestDto {
  @IsString()
  @ApiProperty()
  email: string;

  @IsString()
  fullName: string;

  @IsString()
  customerId: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
  })
  photo?: Express.Multer.File;
}

export class UpdateCustomerUserDto {
  @IsString()
  @Optional()
  email?: string;

  @IsString()
  @Optional()
  fullName?: string;

  @IsString()
  @Optional()
  customerId?: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
  })
  photo?: Express.Multer.File;

  @IsBoolean()
  @Optional()
  ended?: boolean;
}

export class CreateManagerDto {
  @IsString()
  @ApiProperty()
  email: string;

  @IsString()
  fullName: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
  })
  photo?: Express.Multer.File;
}

export class UpdateManagerDto {
  @IsString()
  @Optional()
  fullName: string;

  @FormDataProperty('boolean')
  @IsBoolean()
  @Optional()
  ended?: boolean;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
  })
  @Optional()
  @FormDataProperty('any', true)
  photo?: Express.Multer.File | null;
}

export class CreateCleanerDto {
  @IsString()
  @ApiProperty()
  email: string;

  @IsString()
  fullName: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
  })
  photo?: Express.Multer.File;
}

export class UpdateCleanerDto {
  @IsString()
  @Optional()
  fullName: string;

  @FormDataProperty('boolean')
  @IsBoolean()
  @Optional()
  ended?: boolean;

  @IsString()
  @Optional()
  email: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
  })
  @Optional()
  photo?: Express.Multer.File;
}

class ListManagerUserDto {
  @IsString()
  id: string;

  @IsString()
  email: string;

  @IsString()
  fullName: string;

  @IsDate()
  createdAt: Date;

  @NestedDto(IdNameDto, { optional: true })
  createdBy: IdNameDto | null;

  @NestedDto(AssetDto, { optional: true })
  image: AssetDto | null;
}

class ListManagerDto {
  @IsString()
  id: string;

  @NestedDto(ListManagerUserDto)
  user: ListManagerUserDto;
}

export class ListManagerResponseDto {
  @IsString()
  message: string;

  @NestedDto(ListManagerDto, { isArray: true })
  data: ListManagerDto[];

  @NestedDto(PaginationResponseDto)
  pagination: PaginationResponseDto;
}

class ListCustomerUserDto {
  @IsString()
  id: string;

  @NestedDto(IdNameDto)
  customer: IdNameDto;

  @NestedDto(ListManagerUserDto)
  user: ListManagerUserDto;
}

export class ListCustomerUserResponseDto {
  @IsString()
  message: string;

  @NestedDto(ListCustomerUserDto, { isArray: true })
  data: ListCustomerUserDto[];

  @NestedDto(PaginationResponseDto)
  pagination: PaginationResponseDto;
}

class ListGeneralDto {
  @IsString()
  id: string;

  @NestedDto(ListManagerUserDto)
  user: ListManagerUserDto;
}

export class ListCleanerResponseDto {
  @IsString()
  message: string;

  @NestedDto(ListGeneralDto, { isArray: true })
  data: ListGeneralDto[];

  @NestedDto(PaginationResponseDto)
  pagination: PaginationResponseDto;
}

export class UpdateChecklistSowRequestDto {
  @IsUUID()
  id: string;

  @EnumProperty(ScopeOfWorkStatus)
  @Optional()
  status?: ScopeOfWorkStatus;

  @IsString()
  @Optional()
  remarks?: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
  })
  attachments?: Express.Multer.File[];
}

export class ListManagerQueryDto extends IntersectionType(
  PaginationParamDTO,
  SearchParamDTO,
  DateFilterDto,
) {}

export class ListCustomerUserQueryDto extends IntersectionType(
  PaginationParamDTO,
  SearchParamDTO,
  DateFilterDto,
) {
  @IsUUID()
  @Optional()
  customerId?: string;
}

export class ListCleanersQueryDto extends IntersectionType(
  PaginationParamDTO,
  SearchParamDTO,
  DateFilterDto,
) {}

export class GetManagerResponseDto {
  @IsString()
  message: string;

  @NestedDto(ListManagerDto)
  data: ListManagerDto;
}

export class GetCleanerResponseDto {
  @IsString()
  message: string;

  @NestedDto(ListGeneralDto)
  data: ListGeneralDto;
}
