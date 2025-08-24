import { ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

export class RequestContext<AuthPayload = any> {
  private readonly _req: Request | undefined = undefined;

  private _data: AuthPayload;

  constructor(req: Request, data?: AuthPayload);

  constructor(context: ExecutionContext, data?: AuthPayload);

  constructor(contextOrReq: Request | ExecutionContext, data?: AuthPayload) {
    if (this.isExecutionContext(contextOrReq)) {
      const context = contextOrReq;
      this._req = context.switchToHttp().getRequest();
    } else {
      this._req = contextOrReq;
    }
    this._data = data as any;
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
