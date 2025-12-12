import { Seeder } from '@mikro-orm/seeder';
import { EntityManager } from '@mikro-orm/postgresql';
import { Job } from '../entities/job.entity';
import { Site } from '../entities/site.entity';
import { User } from '../entities/user.entity';
import { JobStatus } from '../entities/types/job';
import { faker } from '@faker-js/faker';

export class JobSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const sites = await em.findAll(Site);
    const users = await em.findAll(User);

    if (sites.length === 0 || users.length === 0) {
      console.warn('No sites or users found. Cannot seed jobs.');
      return;
    }

    const jobs: Job[] = [];
    for (let i = 0; i < 50; i++) {
      const creator = faker.helpers.arrayElement(users);
      const assignee = faker.helpers.arrayElement(users);

      jobs.push(
        em.create(Job, {
          title: faker.hacker.verb() + ' ' + faker.hacker.noun(),
          description: faker.lorem.paragraph(),
          status: faker.helpers.enumValue(JobStatus),
          site: faker.helpers.arrayElement(sites),
          startAt: faker.date.future(),
          createdBy: creator,
          assignedTo: assignee,
        }),
      );
    }

    em.persist(jobs);
  }
}
