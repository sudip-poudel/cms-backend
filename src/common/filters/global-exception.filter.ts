import { DriverException as DatabaseError } from '@mikro-orm/postgresql';
import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { BaseException } from '../error';
import { RequestContext } from '../requestContext';

@Catch()
@Injectable()
export class GlobalExceptionFilter extends BaseExceptionFilter {
  constructor() {
    super();
  }

  catch(baseException: unknown, host: ArgumentsHost): void {
    let exception = baseException;

    if (this.isCustomError(exception)) {
      Logger.error(exception, 'Custom Error');
      exception = new HttpException(
        {
          message: exception.message,
          statusCode: exception.statusCode,
        },
        exception.statusCode,
      );
    }

    if (exception instanceof DatabaseError) {
      Logger.error(exception.message, exception.stack, 'Database Error');
      exception = this.handleDatabaseError(exception);
    }

    super.catch(exception, host);
  }
  private isCustomError(exception: any): exception is BaseException {
    return 'statusCode' in exception;
  }

  private handleDatabaseError(baseException: DatabaseError) {
    if ('code' in baseException) {
      switch (baseException.code) {
        case '22003':
          return new BadRequestException('Numeric value out of range.');
        case '23503':
          return new BadRequestException(
            'Cannot delete due to releted records.',
          );
      }
    }
  }
}
