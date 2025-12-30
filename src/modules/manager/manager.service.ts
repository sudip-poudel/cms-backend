import { RequestContext } from '@/common/requestContext';
import { ConnectionService } from '@/connection.service';
import { Customer, Job, SiteManager } from '@/entities';
import { CustomerUser } from '@/entities/customerUser.entity';
import { EntityManager, sql } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';

@Injectable()
export class ManagerService {
  constructor(
    private em: EntityManager,
    private connectionService: ConnectionService,
  ) {}

  async getSummary(customerId: string) {
    const summary = await this.em
      .createQueryBuilder(Job, 'j')
      .select('j.status')
      .addSelect([sql`count(j.id) as count`])
      .groupBy('status')
      .where({
        site: { customer: this.em.getReference(Customer, customerId) },
      })
      .execute('run', true);

    return summary.rows;
  }

  async findManySites(ctx: RequestContext, userId: string) {
    const em = this.connectionService.db(ctx);

    return this.em.getRepository(SiteManager).findAndCount(
      {
        manager: em.getReference(CustomerUser, userId),
      },
      {
        populate: ['site', 'site.customer'],
      },
    );
  }
}
