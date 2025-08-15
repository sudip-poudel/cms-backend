import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';

export const FormDataProperty = (
  options: 'number' | 'boolean' | 'json' | 'any',
  nullable: boolean = false,
) => {
  return applyDecorators(
    Transform(({ value }) => {
      if (!value || typeof value !== 'string') return value;

      if (nullable && value.toLowerCase() === 'null') return null;

      if (options === 'number') {
        return Number(value);
      } else if (options === 'boolean') {
        return value === 'true';
      } else if (options === 'json') {
        return JSON.parse(value);
      } else {
        return value;
      }
    }),
  );
};
