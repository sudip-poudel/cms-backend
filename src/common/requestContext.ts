import { ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { REQUEST_CONTEXT_KEY } from './constants/constants';

export class RequestContext<AuthPayload = any> {
  private readonly _req: Request | undefined = undefined;

  private _data: AuthPayload;

  constructor(req: Request, data?: AuthPayload);

  constructor(context: ExecutionContext, data?: AuthPayload);

  constructor(contextOrReq: Request | ExecutionContext, data?: AuthPayload) {
    if (this.isExecutionContext(contextOrReq)) {
      const context = contextOrReq;
      const req: Request = context.switchToHttp().getRequest();
      if ((req as any)[REQUEST_CONTEXT_KEY]) {
        return (req as any)[REQUEST_CONTEXT_KEY];
      } else {
        this._req = req;
      }
    } else {
      this._req = contextOrReq;
    }
    this._data = data as any;

    if (this._req) {
      (this._req as any)[REQUEST_CONTEXT_KEY] = this;
    }
  }

  get req(): Request | undefined {
    return this._req;
  }

  get data(): AuthPayload {
    return this._data;
  }

  set data(data: AuthPayload) {
    this._data = data;
  }

  private isExecutionContext(obj: any): obj is ExecutionContext {
    return (
      typeof obj.getType === 'function' &&
      typeof obj.switchToHttp === 'function' &&
      typeof obj.switchToRpc === 'function'
    );
  }
}
