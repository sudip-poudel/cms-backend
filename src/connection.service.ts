import { Injectable } from '@nestjs/common';
import {
  EntityName,
  EntityRepository,
  GetRepository,
  MikroORM,
} from '@mikro-orm/core';
import { RequestContext } from './common/requestContext';
import { EntityManager } from '@mikro-orm/postgresql';

export const ENTITIY_MANAGER_KEY = Symbol('ENTITY_MANAGER_KEY');

@Injectable()
export class ConnectionService {
  constructor(
    private readonly em: EntityManager,
    private readonly orm: MikroORM,
  ) {}

  /**
   * Return an EntityManager — prefers a transaction-scoped EM attached to ctx,
   * falls back to the global EM (orm.em).
   */
  public db(ctx?: RequestContext): EntityManager {
    const tEm = (ctx as any)?.[ENTITIY_MANAGER_KEY] as
      | EntityManager
      | undefined;
    return tEm ?? this.em.fork();
  }

  getRepository<
    Entity extends object,
    Repository extends EntityRepository<Entity> = EntityRepository<Entity>,
  >(
    ctx: RequestContext | undefined,
    entity: EntityName<Entity>,
  ): GetRepository<Entity, Repository> {
    if (ctx instanceof RequestContext) {
      let em: EntityManager;
      em = (ctx as any)?.[ENTITIY_MANAGER_KEY];

      if (!em) {
        em = this.em.fork();
      }
      return em.getRepository(entity) as GetRepository<Entity, Repository>;
    }
    return this.em.fork().getRepository(entity);
  }

  /**
   * Convenience: get the raw MikroORM instance (if you need migrations, schema generator, etc.)
   */
  public ormInstance(): MikroORM {
    return this.orm;
  }
}
