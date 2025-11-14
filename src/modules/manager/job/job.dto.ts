import { NestedDto } from '@/common/decorators';
import { IsString } from 'class-validator';

class ManagerGenerateQrTokenDto {
  @IsString()
  token: string;
}

export class ManagerGenerateQrTokenResponseDto {
  @IsString()
  message: string;

  @NestedDto(ManagerGenerateQrTokenDto)
  data: ManagerGenerateQrTokenDto;
}
