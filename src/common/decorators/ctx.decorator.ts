import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { RequestContext } from '../requestContext';
import { AuthPayload, StaffPayload, UserPayload } from '../utils/jwt';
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

export type UserRequstContext = RequestContext<UserPayload>;
export type StaffRequestContext = RequestContext<StaffPayload>;
