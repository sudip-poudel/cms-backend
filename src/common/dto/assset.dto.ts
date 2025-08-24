import { IsString, IsUUID } from 'class-validator';

export class AssetDto {
  @IsUUID()
  id: string;

  @IsString()
  name: string;

  @IsString()
  url: string;
}
