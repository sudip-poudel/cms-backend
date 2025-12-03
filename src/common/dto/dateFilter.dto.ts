import { IsDateString } from 'class-validator';
import { Optional } from '../decorators';

export class DateFilterDto {
  @IsDateString()
  @Optional()
  dateFrom?: Date;

  @IsDateString()
  @Optional()
  dateTo?: Date;
}
