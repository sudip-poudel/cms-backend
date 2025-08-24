import { IsString, IsUUID } from 'class-validator';

export class IdNameDto {
  @IsUUID()
  id: string;

  @IsString()
  name: string;
}

export class IdDto {
  @IsUUID()
  id: string;
}
