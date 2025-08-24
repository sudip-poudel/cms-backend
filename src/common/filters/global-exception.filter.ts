import { ValidationError as DatabaseError } from '@mikro-orm/core';
import {
  ArgumentsHost,
  Catch,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { BaseException } from '../error';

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
      exception = new HttpException(
        {
          message: 'Internal Server Error',
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    super.catch(exception, host);
  }
  private isCustomError(exception: any): exception is BaseException {
    return 'statusCode' in exception;
  }
}
