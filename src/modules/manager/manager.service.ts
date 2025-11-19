import { Job, User } from '@/entities';
import { EntityManager, sql } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';

@Injectable()
export class ManagerService {
  constructor(private em: EntityManager) {}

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
}
