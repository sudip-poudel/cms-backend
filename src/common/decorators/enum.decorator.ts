import { applyDecorators } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, ValidationOptions } from 'class-validator';

type ValidOptions = ValidationOptions & { nullable?: boolean };

export const EnumProperty = (entity: object, validOptions?: ValidOptions) => {
  return applyDecorators(
    IsEnum(entity, validOptions),
    ApiProperty({
      type: 'string',
      enum: Object.values(entity),
      nullable: validOptions?.nullable,
      isArray: validOptions?.each,
    }),
  );
};
