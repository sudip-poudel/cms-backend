import { SchemaObject } from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';

export interface BaseException {
  statusCode: number;
  schema?: SchemaObject;
  message: any;
}
