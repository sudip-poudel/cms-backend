import { applyDecorators } from '@nestjs/common';
import {
  ClassConstructor,
  plainToInstance,
  Transform,
  Type,
} from 'class-transformer';
import { IsArray, IsObject, IsOptional, ValidateNested } from 'class-validator';

type NestedDtoOptions = {
  optional?: boolean;
  isArray?: boolean;
  transform?: 'number' | 'json' | 'string';
};
export function NestedDto(
  dto: ClassConstructor<any>,
  options: NestedDtoOptions = {},
) {
  const { optional, isArray = false, transform } = options;
  const decorators: PropertyDecorator[] = [];

  if (transform) {
    let transformedData: any;
    decorators.push(
      Transform(({ value }) => {
        if (transform === 'number') {
          transformedData = Number(value);
        } else if (transform === 'json') {
          transformedData =
            typeof value === 'string' ? JSON.parse(value) : undefined;
        } else if (transform === 'string') {
          transformedData = String(value);
        }
        return plainToInstance(dto, transformedData);
      }),
    );
  }
  if (isArray) {
    decorators.push(IsArray());
    decorators.push(ValidateNested({ each: true }));
  } else {
    decorators.push(IsObject());
    decorators.push(ValidateNested({ each: false }));
  }
  if (optional) {
    decorators.push(IsOptional());
  }
  decorators.push(Type(() => dto));

  return applyDecorators(...decorators);
}
