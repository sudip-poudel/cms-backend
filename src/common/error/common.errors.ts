import { BaseException } from '.';
import {
  ValidationError as ClassValidatorError,
  HttpStatus,
} from '@nestjs/common';

export class NotAuthorizedException implements BaseException {
  public readonly message = 'User Not Authorized';
  constructor() {}
  public readonly statusCode = HttpStatus.UNAUTHORIZED;
}

export class InvalidCredentialsException implements BaseException {
  public readonly message = 'Invalid Credentials';
  constructor() {}
  public readonly statusCode = HttpStatus.UNAUTHORIZED;
}

export class EntityNotFoundException implements BaseException {
  constructor(public readonly entity: string) {
    this.message = `${this.entity} Not Found`;
  }
  public readonly message: string;
  public readonly statusCode = HttpStatus.NOT_FOUND;
}

export class EntityAlreadyExistsException implements BaseException {
  constructor(public readonly entity: string) {
    this.message = `${this.entity} already exists`;
  }
  public readonly message: string;
  public readonly statusCode = HttpStatus.CONFLICT;
}

export class GeneralException implements BaseException {
  constructor(
    public readonly message: string,
    private code?: number,
  ) {
    this.statusCode = this.code || HttpStatus.INTERNAL_SERVER_ERROR;
  }
  public readonly statusCode: number;
}

export class ValidationException implements BaseException {
  public readonly statusCode = HttpStatus.NOT_ACCEPTABLE;

  static schema = {
    type: 'object',
    additionalProperties: { type: 'array', items: { type: 'string' } },
  };

  constructor(private data: ClassValidatorError[]) {}

  message() {
    const formattedError: { [key: string]: string[] } = {};

    function flatten(err: ClassValidatorError, key = '') {
      const path = key + err.property;
      if (err.constraints) {
        if (!formattedError[path]) formattedError[path] = [];
        formattedError[path].push(...Object.values(err.constraints));
      } else if (err.children) {
        for (let j = 0; j < err.children.length; j++)
          flatten(err.children[j], path + '.');
      }
    }

    if (this.data) {
      for (let i = 0; i < this.data.length || 0; i++) {
        flatten(this.data[i]);
      }
    }

    return formattedError;
  }

  public error = this.message();
}
