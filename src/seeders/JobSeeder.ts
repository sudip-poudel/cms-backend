import { Seeder } from '@mikro-orm/seeder';
import { EntityManager } from '@mikro-orm/postgresql';
import { Job } from '../entities/job.entity';
import { Site } from '../entities/site.entity';
import { User } from '../entities/user.entity';
import { JobStatus } from '../entities/types/job';
import { faker } from '@faker-js/faker';
import { ScopeOfWork } from '@/entities';
import { Checklist } from '../entities/checklist.entity';
import { ScopeOfWorkStatus } from '../entities/types/checkList';
import { UserRole } from '../entities/types/user';

export class JobSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const sites = await em.findAll(Site);
    const users = await em.findAll(User);
    const sows = await em.findAll(ScopeOfWork);

    if (sites.length === 0 || users.length === 0 || sows.length === 0) {
      console.warn('No sites, users, or SOWs found. Cannot seed jobs.');
      return;
    }

    const cleanerUsers = users.filter((user) => user.role === UserRole.CLEANER);

    const jobs: Job[] = [];
    for (let i = 0; i < 50; i++) {
      const creator = faker.helpers.arrayElement(users);
      const assignee = faker.helpers.arrayElement(
        cleanerUsers.length > 0 ? cleanerUsers : users,
      );

      const job = em.create(Job, {
        title: `${faker.hacker.verb()} ${faker.hacker.noun()}`,
        description: faker.lorem.paragraph(),
        status: faker.helpers.enumValue(JobStatus),
        site: faker.helpers.arrayElement(sites),
        startAt: faker.date.future(),
        createdBy: creator,
        assignedTo: assignee,
      });

      const checklistCount = faker.number.int({ min: 1, max: 5 });
      for (let j = 0; j < checklistCount; j++) {
        const checklist = em.create(Checklist, {
          job,
          scopeOfWork: faker.helpers.arrayElement(sows),
          remarks: faker.lorem.sentence(),
          status: faker.helpers.enumValue(ScopeOfWorkStatus),
        });
        job.checklists.add(checklist);
      }

      jobs.push(job);
    }

    await em.persist(jobs).flush();
  }
}
