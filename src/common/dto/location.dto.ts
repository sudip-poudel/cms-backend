import { IsNumber, IsString } from 'class-validator';
import { Optional } from '../decorators';

export class LocationDto {
  constructor(partial: LocationDto) {
    Object.assign(this, partial);
  }

  @IsString()
  @Optional()
  postcode: string | null;

  @IsString()
  @Optional()
  placeId: string | null;

  @IsNumber()
  latitude: number;

  @IsString()
  address: string;

  @IsNumber()
  longitude: number;

  @IsNumber()
  tolerableRadius: number; // in meters
}
