import { RequestContext } from '@/common/requestContext';
import { ConnectionService } from '@/connection.service';
import { Job, SiteCleaner, User } from '@/entities';
import { EntityManager, sql } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';

@Injectable()
export class StaffService {
  constructor(
    private em: EntityManager,
    private connectionService: ConnectionService,
  ) {}

  async getSummary(staffId: string) {
    const summary = await this.em
      .createQueryBuilder(Job, 'j')
      .select('j.status')
      .addSelect([sql`count(j.id) as count`])
      .groupBy('status')
      .where({ assignedTo: this.em.getReference(User, staffId) })
      .execute('run', true);

    return summary.rows;
  }

  async findManySites(ctx: RequestContext, staffId: string) {
    const em = this.connectionService.db(ctx);

    return this.em.getRepository(SiteCleaner).findAndCount(
      {
        cleaner: em.getReference(User, staffId),
      },
      {
        populate: ['site', 'site.customer'],
      },
    );
  }
}
