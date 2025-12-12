import { Seeder } from '@mikro-orm/seeder';
import { EntityManager } from '@mikro-orm/postgresql';
import { SOWGroup } from '../entities/SOWGroup.entity';
import { faker } from '@faker-js/faker';

export class SOWGroupSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const groups: SOWGroup[] = [];

    // Create a few standard groups
    const groupNames = [
      'General Cleaning',
      'Deep Cleaning',
      'Maintenance',
      'Inspection',
      'Emergency',
    ];

    for (const name of groupNames) {
      groups.push(
        em.create(SOWGroup, {
          title: name,
          description: faker.lorem.sentence(),
        }),
      );
    }

    await em.persist(groups).flush();
  }
}
