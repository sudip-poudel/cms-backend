import { Injectable } from '@nestjs/common';
import { ConnectionService } from '@/connection.service';
import { UserRole } from '@/entities/types/user';
import { FilterQuery } from '@mikro-orm/postgresql';
import { RequestContext } from '@/common/requestContext';
import { Site, User } from '@/entities';
import { EntityNotFoundException } from '@/common/error/common.errors';
import { Manager } from '@/entities/manager.entity';
import { REQUEST_AUTHZ_CONTEXT_KEY } from '@/common/constants/constants';

export type SiteScope =
  | { all: true; siteIds: null } // admin
  | { all: false; siteIds: string[] }; // manager

export type CustomerScope =
  | { all: true; customerIds: null }
  | { all: false; customerIds: string[] };

export type AuthorizationContext = {
  userId: string;
  role: UserRole;
  managerId: string | null;
  customerIds: string[];
  siteIds: string[];
  all: boolean;
};

@Injectable()
export class AuthorizationService {
  constructor(private readonly connection: ConnectionService) {}

  private getContextCache(
    ctx: RequestContext,
  ): Record<string, AuthorizationContext> | undefined {
    const req = ctx.req as any;

    if (!req) {
      return undefined;
    }

    if (!req[REQUEST_AUTHZ_CONTEXT_KEY]) {
      req[REQUEST_AUTHZ_CONTEXT_KEY] = {};
    }

    return req[REQUEST_AUTHZ_CONTEXT_KEY] as Record<
      string,
      AuthorizationContext
    >;
  }

  private async getUserOrThrow(ctx: RequestContext, userId: string) {
    const user = await this.connection
      .db(ctx)
      .findOne(User, { id: userId }, { fields: ['id', 'role'] });

    if (!user) {
      throw new EntityNotFoundException('User');
    }

    return user;
  }

  async getAuthorizationContext(
    ctx: RequestContext,
    userId: string,
  ): Promise<AuthorizationContext> {
    const cache = this.getContextCache(ctx);
    const cached = cache?.[userId];

    if (cached) {
      return cached;
    }

    const em = this.connection.db(ctx);
    const user = await this.getUserOrThrow(ctx, userId);

    if (user.role === UserRole.ADMIN) {
      const adminContext: AuthorizationContext = {
        userId,
        role: user.role,
        managerId: null,
        customerIds: [],
        siteIds: [],
        all: true,
      };

      if (cache) {
        cache[userId] = adminContext;
      }

      return adminContext;
    }

    if (user.role !== UserRole.MANAGER) {
      const restrictedContext: AuthorizationContext = {
        userId,
        role: user.role,
        managerId: null,
        customerIds: [],
        siteIds: [],
        all: false,
      };

      if (cache) {
        cache[userId] = restrictedContext;
      }

      return restrictedContext;
    }

    const manager = await em.findOne(
      Manager,
      {
        user: {
          id: userId,
        },
      },
      {
        populate: ['customers:ref'],
      },
    );

    const customerIds = manager?.customers.getIdentifiers<string>() || [];
    const siteIds =
      customerIds.length === 0
        ? []
        : (
            await em.find(
              Site,
              {
                customer: {
                  id: {
                    $in: customerIds,
                  },
                },
              },
              {
                fields: ['id'],
              },
            )
          ).map((site) => site.id);

    const managerContext: AuthorizationContext = {
      userId,
      role: user.role,
      managerId: manager?.id || null,
      customerIds,
      siteIds,
      all: false,
    };

    if (cache) {
      cache[userId] = managerContext;
    }

    return managerContext;
  }

  async getSiteScope(ctx: RequestContext, userId: string): Promise<SiteScope> {
    const authz = await this.getAuthorizationContext(ctx, userId);

    if (authz.all) {
      return { all: true, siteIds: null };
    }

    return { all: false, siteIds: authz.siteIds };
  }

  async getCustomerScope(
    ctx: RequestContext,
    userId: string,
  ): Promise<CustomerScope> {
    const authz = await this.getAuthorizationContext(ctx, userId);

    if (authz.all) {
      return { all: true, customerIds: null };
    }

    return { all: false, customerIds: authz.customerIds };
  }

  async withSiteScope<T extends object>(
    ctx: RequestContext,
    userId: string,
    baseWhere: FilterQuery<T>,
    scopedWhere: (siteIds: string[]) => FilterQuery<T>,
  ): Promise<FilterQuery<T>> {
    const scope = await this.getSiteScope(ctx, userId);

    if (scope.all) {
      return baseWhere;
    }

    return { $and: [baseWhere, scopedWhere(scope.siteIds)] } as FilterQuery<T>;
  }

  async withCustomerScope<T extends object>(
    ctx: RequestContext,
    userId: string,
    baseWhere: FilterQuery<T>,
    scopedWhere: (customerIds: string[]) => FilterQuery<T>,
  ): Promise<FilterQuery<T>> {
    const scope = await this.getCustomerScope(ctx, userId);

    if (scope.all) {
      return baseWhere;
    }

    return {
      $and: [baseWhere, scopedWhere(scope.customerIds)],
    } as FilterQuery<T>;
  }

  async canAccessSite(
    ctx: RequestContext,
    data: { userId: string; siteId: string },
  ): Promise<boolean> {
    let authz: AuthorizationContext;
    try {
      authz = await this.getAuthorizationContext(ctx, data.userId);
    } catch {
      return false;
    }

    if (authz.all) {
      return true;
    }

    return authz.siteIds.includes(data.siteId);
  }

  async canAccessCustomer(
    ctx: RequestContext,
    data: { userId: string; customerId: string },
  ): Promise<boolean> {
    let authz: AuthorizationContext;
    try {
      authz = await this.getAuthorizationContext(ctx, data.userId);
    } catch {
      return false;
    }

    if (authz.all) {
      return true;
    }

    return authz.customerIds.includes(data.customerId);
  }
}
