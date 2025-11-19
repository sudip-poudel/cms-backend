import { NestedDto } from '@/common/decorators';
import { IsNumber, IsString } from 'class-validator';

class DashboardSummaryDto {
  @IsNumber()
  pending: number;

  @IsNumber()
  completed: number;

  @IsNumber()
  upcomming: number;

  @IsNumber()
  cancelled: number;
}

export class DashboardSummaryResponseDto {
  @IsString()
  message: string;

  @NestedDto(DashboardSummaryDto)
  data: DashboardSummaryDto;
}
