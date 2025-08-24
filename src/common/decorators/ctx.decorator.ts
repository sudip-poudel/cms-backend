import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { RequestContext } from '../requestContext';
import {
  AdminPayload,
  AuthPayload,
  GeneralPayload,
  ManagerPayload,
} from '../utils/jwt';
import { NotAuthorizedException } from '../error/common.errors';

export const Ctx = createParamDecorator(
  (type: 'user' | 'admin' | 'manager' | undefined, ctx: ExecutionContext) => {
    const requestContext = new RequestContext<AuthPayload>(ctx);

    if (type && !requestContext.data) {
      throw new NotAuthorizedException();
    }
    return requestContext;
  },
);

export type AdminRequestContext = RequestContext<AdminPayload>;
export type ManagerRequestContext = RequestContext<ManagerPayload>;
export type GeneralRequestContext = RequestContext<GeneralPayload>;
