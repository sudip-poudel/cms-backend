import { Customer, Job, User } from '@/entities';
import { CustomerUser } from '@/entities/customerUser.entity';
import { EntityManager, sql } from '@mikro-orm/postgresql';
import { Injectable } from '@nestjs/common';

@Injectable()
export class ManagerService {
  constructor(private em: EntityManager) {}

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
}
