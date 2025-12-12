import { Seeder } from '@mikro-orm/seeder';
import { EntityManager } from '@mikro-orm/postgresql';
import { SiteCleaner } from '../entities/siteCleaner.entity';
import { Site } from '../entities/site.entity';
import { User } from '../entities/user.entity';
import { UserRole } from '../entities/types/user';
import { faker } from '@faker-js/faker';

export class SiteCleanerSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const sites = await em.findAll(Site);
    // Find users who are cleaners.
    // Since we used UserRole.STAFF as a placeholder for cleaner in UserSeeder (or just random users),
    // we will select from all users or filter if possible.
    // UserSeeder created users with UserRole.Admin, Manager, Cleaner (mapped to STAFF).
    // Let's just fetch all and pick array elements.
    const users = await em.findAll(User);

    if (sites.length === 0 || users.length === 0) {
      console.warn('No sites or users found. Cannot seed site cleaners.');
      return;
    }

    const siteCleaners: SiteCleaner[] = [];

    for (const site of sites) {
      const numCleaners = faker.number.int({ min: 1, max: 3 });
      const selectedCleaners = faker.helpers.arrayElements(users, numCleaners);

      for (const cleaner of selectedCleaners) {
        // Avoid duplicates if unique constraint exists (it does: @Unique({ properties: ['site', 'cleaner'] }))
        // faker.helpers.arrayElements keeps unique elements from the source array, so valid for this iteration.
        // But if we run seeder multiple times or logic changes, check existence.
        // Here we are creating fresh, so simple loop is fine.

        siteCleaners.push(
          em.create(SiteCleaner, {
            site: site,
            cleaner: cleaner,
          }),
        );
      }
    }

    em.persist(siteCleaners);
  }
}
