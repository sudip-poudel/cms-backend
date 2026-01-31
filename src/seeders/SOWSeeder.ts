import { Seeder } from '@mikro-orm/seeder';
import { EntityManager } from '@mikro-orm/postgresql';
import { ScopeOfWork } from '../entities/ScopeOfWork.entity';
import { SOWGroup } from '../entities/SOWGroup.entity';
import { User } from '../entities/user.entity';
import { faker } from '@faker-js/faker';

export class SOWSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const groups = await em.findAll(SOWGroup);
    const users = await em.findAll(User);

    if (groups.length === 0 || users.length === 0) {
      console.warn('No SOW groups or users found. Cannot seed SOWs.');
      return;
    }

    const sows: ScopeOfWork[] = [];

    // Create 3-5 SOWs per group
    for (const group of groups) {
      const numSOWs = faker.number.int({ min: 3, max: 5 });
      for (let i = 0; i < numSOWs; i++) {
        sows.push(
          em.create(ScopeOfWork, {
            title: faker.hacker.phrase(),
            description: faker.lorem.paragraph(),
            sowGroup: group,
            createdBy: faker.helpers.arrayElement(users),
          }),
        );
      }
    }

    await em.persist(sows).flush();
  }
}
