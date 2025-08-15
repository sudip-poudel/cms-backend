import { applyDecorators } from '@nestjs/common';
import { ApiPropertyOptional, ApiPropertyOptions } from '@nestjs/swagger';
import { IsOptional, ValidationOptions } from 'class-validator';

export const Optional = (
  validationOptions?: ValidationOptions,
  apiPropertyOptions?: ApiPropertyOptions,
) => {
  return applyDecorators(
    IsOptional(validationOptions),
    ApiPropertyOptional(apiPropertyOptions),
  );
};
