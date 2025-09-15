import {
  CallHandler,
  ExecutionContext,
  Injectable,
  InternalServerErrorException,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ClassConstructor, plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { Observable, switchMap } from 'rxjs';
import { RESPONSE_DTO } from '../constants/constants';
import { ValidationException } from '../error/common.errors';

/* eslint-disable */
@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}
  intercept(
    context: ExecutionContext,
    next: CallHandler<any>,
  ): Observable<any> | Promise<Observable<any>> {
    const dto = this.reflector.get<ClassConstructor<any>>(
      RESPONSE_DTO,
      context.getHandler(),
    );

    return next.handle().pipe(
      switchMap(async (data) => {
        if (!dto) return data;
        const transformedData = plainToInstance(dto, data);
        const errors = await validate(transformedData, {
          whitelist: true,
          forbidNonWhitelisted: true,
        });

        if (errors.length > 0) {
          const exception = new ValidationException(errors);
          Logger.warn(exception.message(), 'Response Validator');

          throw new InternalServerErrorException();
        }

        return transformedData;
      }),
    );
  }
}
