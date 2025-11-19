import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { Observable } from 'rxjs';
import {
  AUTH_HEADER,
  IS_PUBLIC,
  REQUIRED_PERMISSION,
} from '../constants/constants';
import { RequestContext } from '../requestContext';
import { ConfigService } from '@nestjs/config';
import { AppConfig } from '@/configuration/config';
import { AuthPayload, decodePayload } from '../utils/jwt';
import { NotAuthorizedException } from '../error/common.errors';
import { RequiredPermission } from '@/types/permission';
import { checkUserPermission } from '../utils/checkuserPermission';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private configService: ConfigService<AppConfig, true>,
  ) {}
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const req: Request = context.switchToHttp().getRequest();

    const { isPublic, requiredPermissions } = this.getHandler(context);

    const ctx = new RequestContext<AuthPayload>(
      context,
      !isPublic ? this.extractPayload(req) : undefined,
    );

    if (isPublic) {
      return true;
    } else if (!ctx.data) {
      Logger.error('No auth data found in request', 'AuthGuard');
      throw new NotAuthorizedException();
    }

    if (requiredPermissions) {
      const permissionAllowed = checkUserPermission(
        ctx.data,
        requiredPermissions,
      );

      if (!permissionAllowed) {
        Logger.error('User does not have required permissions', 'AuthGuard');
        Logger.error(
          `Required: ${requiredPermissions.toString()}`,
          'AuthGuard',
        );
        Logger.error(`Has: ${ctx.data as any}`, 'AuthGuard');
        throw new NotAuthorizedException();
      }
      return true;
    }
    return false;
  }
  private getHandler(context: ExecutionContext) {
    const isPublic = this.reflector.get<boolean>(
      IS_PUBLIC,
      context.getHandler(),
    );

    const requiredPermissions = this.reflector.get<RequiredPermission[]>(
      REQUIRED_PERMISSION,
      context.getHandler(),
    );

    return {
      isPublic,
      requiredPermissions,
    };
  }

  private extractPayload(req: Request) {
    const jwtSecret = this.configService.get('jwtSecret', { infer: true });
    const [header, headerToken] = req.headers.authorization?.split(' ') || [];

    const cookieToken: string | undefined = req.cookies
      ? req.cookies[AUTH_HEADER]
      : undefined;

    const token =
      header === 'Bearer' && headerToken ? headerToken : cookieToken;

    let data: AuthPayload | undefined = undefined;

    if (token) {
      const decoded = decodePayload<AuthPayload>(token, jwtSecret);
      if (decoded.valid) {
        data = decoded.data;
      }
    }
    return data;
  }
}
