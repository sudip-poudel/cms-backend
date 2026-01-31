import { Seeder } from '@mikro-orm/seeder';
import { EntityManager } from '@mikro-orm/postgresql';
import { SiteManager } from '../entities/siteManager.entity';
import { Site } from '../entities/site.entity';
import { faker } from '@faker-js/faker';
import { Manager } from '../entities/manager.entity';

export class SiteManagerSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const sites = await em.findAll(Site);
    const managers = await em.findAll(Manager);

    if (sites.length === 0 || managers.length === 0) {
      console.warn('No sites or managers found. Cannot seed site managers.');
      return;
    }

    const siteManagers: SiteManager[] = [];

    // Assign 1-2 managers per site
    for (const site of sites) {
      const numManagers = faker.number.int({
        min: 1,
        max: Math.min(2, managers.length),
      });
      const selectedManagers = faker.helpers.arrayElements(
        managers,
        numManagers,
      );

      for (const manager of selectedManagers) {
        siteManagers.push(
          em.create(SiteManager, {
            site: site,
            manager: manager,
          }),
        );
      }
    }

    await em.persist(siteManagers).flush();
  }
}
