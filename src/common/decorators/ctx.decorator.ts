import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { RequestContext } from '../requestContext';
import { AuthPayload, CustomerPayload, UserPayload } from '../utils/jwt';
import { NotAuthorizedException } from '../error/common.errors';

export const Ctx = createParamDecorator(
  (type: 'user' | 'customer' | undefined, ctx: ExecutionContext) => {
    const requestContext = new RequestContext<AuthPayload>(ctx);

    if (type && !requestContext.data) {
      throw new NotAuthorizedException();
    }
    return requestContext;
  },
);

export type UserRequestContext = RequestContext<UserPayload>;
export type CustomerRequestContext = RequestContext<CustomerPayload>;
