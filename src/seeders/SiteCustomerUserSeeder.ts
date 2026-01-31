import { Seeder } from '@mikro-orm/seeder';
import { EntityManager } from '@mikro-orm/postgresql';
import { SiteCustomerUser } from '../entities/siteCustomerUser.entity';
import { Site } from '../entities/site.entity';
import { CustomerUser } from '../entities/customerUser.entity';
import { faker } from '@faker-js/faker';

export class SiteCustomerUserSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const sites = await em.findAll(Site, { populate: ['customer'] });
    const customerUsers = await em.findAll(CustomerUser, {
      populate: ['customer'],
    });

    if (sites.length === 0 || customerUsers.length === 0) {
      console.warn('No sites or customer users found. Cannot seed site users.');
      return;
    }

    const siteCustomerUsers: SiteCustomerUser[] = [];

    for (const site of sites) {
      const compatibleUsers = customerUsers.filter(
        (customerUser) => customerUser.customer.id === site.customer.id,
      );

      if (compatibleUsers.length === 0) {
        continue;
      }

      const count = faker.number.int({
        min: 1,
        max: Math.min(3, compatibleUsers.length),
      });
      const selectedUsers = faker.helpers.arrayElements(compatibleUsers, count);

      for (const customerUser of selectedUsers) {
        siteCustomerUsers.push(
          em.create(SiteCustomerUser, {
            site,
            customerUser,
          }),
        );
      }
    }

    if (siteCustomerUsers.length === 0) {
      console.warn('No site customer users generated for seeding.');
      return;
    }

    await em.persist(siteCustomerUsers).flush();
  }
}
