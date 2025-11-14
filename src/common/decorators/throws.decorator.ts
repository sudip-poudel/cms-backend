import { Type, applyDecorators } from '@nestjs/common';
import { ApiResponse, ApiResponseOptions } from '@nestjs/swagger';
import {
  ResponseObject,
  SchemaObject,
} from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';
import { BaseException } from '../error';

export type Func = () => void;

export interface ApiExceptionOptions
  extends Omit<ResponseObject, 'description'> {
  exception: Type<BaseException>;
  description?: string;
  type?: Func | [Func];
  isArray?: boolean;
  schema?: SchemaObject;
}

export const Throws = (
  ...args: Type<BaseException>[]
): MethodDecorator & ClassDecorator => {
  const decorators: (MethodDecorator & ClassDecorator)[] = [];

  const statusCodeToSchemaMap: { [key: string]: SchemaObject[] } = {};

  for (const exception of args) {
    const instance = new exception();

    const messageSchema = instance.schema || { type: 'string' };
    const statusCode = instance.statusCode.toString();

    if (!statusCodeToSchemaMap[statusCode]) {
      statusCodeToSchemaMap[statusCode] = [];
    }

    statusCodeToSchemaMap[statusCode].push({
      type: 'object',
      title: instance.constructor.name,
      properties: {
        statusCode: {
          type: 'number',
          example: instance.statusCode,
        },
        message: messageSchema,
        error: {
          type: 'string',
          enum: [instance.statusCode],
          example: instance.statusCode,
        },
      },
      required: ['statusCode', 'message', 'error'],
    });
  }

  for (const statusCode in statusCodeToSchemaMap) {
    const schemas = statusCodeToSchemaMap[statusCode];

    let apiResponseOptions: ApiResponseOptions;
    if (schemas.length === 1) {
      apiResponseOptions = {
        status: Number(statusCode),
        description: schemasToDescription(schemas),
        schema: schemas[0],
      };
    } else {
      apiResponseOptions = {
        status: Number(statusCode),
        description: schemasToDescription(schemas),
        schema: {
          oneOf: schemas,
        },
      };
    }

    decorators.push(ApiResponse(apiResponseOptions));
  }

  return applyDecorators(...decorators);
};

function schemasToDescription(schemas: SchemaObject[]) {
  return (
    schemas
      .map((s) => {
        const title = s.title;
        const errorProp = s.properties?.error;
        const code =
          errorProp && 'example' in errorProp ? errorProp.example : undefined;

        if (title && code) return `${title} (${code})`;

        return '';
      })
      .filter(Boolean)
      .join(' | ') || 'Error'
  );
}
