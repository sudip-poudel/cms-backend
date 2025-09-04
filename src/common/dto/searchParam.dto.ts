import { IsString } from 'class-validator';
import { Optional } from '../decorators';

export class SearchParamDTO {
  @IsString()
  @Optional()
  search?: string;
}
