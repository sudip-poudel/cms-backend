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

export class CreateManagerDto {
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

export class CreateGeneralDto {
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

export class UpdateGeneralDto {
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

class ListManagerDto {
  @IsString()
  id: string;

  @IsString()
  email: string;

  @IsString()
  fullName: string;

  @IsDate()
  createdAt: Date;

  @NestedDto(IdNameDto)
  createdBy: IdNameDto;

  @NestedDto(AssetDto, { optional: true })
  image: AssetDto | null;
}

export class ListManagerResponseDto {
  @IsString()
  message: string;

  @NestedDto(ListManagerDto, { isArray: true })
  data: ListManagerDto[];

  @NestedDto(PaginationResponseDto)
  pagination: PaginationResponseDto;
}

class ListGeneralDto {
  @IsString()
  id: string;

  @IsString()
  email: string;

  @IsString()
  fullName: string;

  @IsDateString()
  createdAt: string;

  // @NestedDto(IdNameDto)
  // createdBy: IdNameDto;

  @NestedDto(AssetDto, { optional: true })
  image: AssetDto | null;
}

export class ListGeneralResponseDto {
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
) {
  @IsUUID()
  @Optional()
  customerId?: string;
}

export class ListGeneralsQueryDto extends IntersectionType(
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

export class GetGeneralResponseDto {
  @IsString()
  message: string;

  @NestedDto(ListGeneralDto)
  data: ListGeneralDto;
}
