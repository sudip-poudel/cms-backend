import { IsNotEmpty, IsString } from 'class-validator';
import { NestedDto } from '../decorators';
import { IdDto } from './idName.dto';

export class MessageResponseDto {
  @IsString()
  @IsNotEmpty()
  message: string;
}

export class MessageResponseWithIdDataDto {
  @IsString()
  @IsNotEmpty()
  message: string;

  @NestedDto(IdDto)
  data: IdDto;
}
