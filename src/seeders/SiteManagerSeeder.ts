import { Seeder } from '@mikro-orm/seeder';
import { EntityManager } from '@mikro-orm/postgresql';
import { SiteManager } from '../entities/siteManager.entity';
import { Site } from '../entities/site.entity';
import { CustomerUser } from '../entities/customerUser.entity';
import { faker } from '@faker-js/faker';

export class SiteManagerSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const sites = await em.findAll(Site);
    const customerUsers = await em.findAll(CustomerUser);

    if (sites.length === 0 || customerUsers.length === 0) {
      console.warn(
        'No sites or customer users found. Cannot seed site managers.',
      );
      return;
    }

    const siteManagers: SiteManager[] = [];

    // Assign 1-2 managers per site
    for (const site of sites) {
      // Filter customer users belonging to the site's customer to ensure validity if strict,
      // but for seeding checking customer relation might be needed if SiteManager must be from same customer.
      // Looking at entities: Site -> Customer, CustomerUser -> Customer.
      // Ideally a SiteManager should be a CustomerUser of the same Customer as the Site.

      // Let's filter compatible managers
      const compatibleManagers = customerUsers.filter(
        (cu) => cu.customer.id === site.customer.id,
      );

      if (compatibleManagers.length > 0) {
        const numManagers = faker.number.int({
          min: 1,
          max: Math.min(2, compatibleManagers.length),
        });
        const selectedManagers = faker.helpers.arrayElements(
          compatibleManagers,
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
    }

    em.persist(siteManagers);
  }
}
