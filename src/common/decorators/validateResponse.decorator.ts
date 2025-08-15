import { applyDecorators, SetMetadata } from '@nestjs/common';
import { ClassConstructor } from 'class-transformer';
import { RESPONSE_DTO } from '../constants/constants';

export const ValidateResponse = (dto: ClassConstructor<any>) => {
  return applyDecorators(SetMetadata(RESPONSE_DTO, dto));
};
