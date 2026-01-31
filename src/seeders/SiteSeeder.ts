import { Seeder } from '@mikro-orm/seeder';
import { EntityManager } from '@mikro-orm/postgresql';
import { Site } from '../entities/site.entity';
import { Customer } from '../entities/customer.entity';
import { User } from '../entities/user.entity';
import { faker } from '@faker-js/faker';
import { Location } from '../entities/location.entity';

export class SiteSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const customers = await em.findAll(Customer);
    const users = await em.findAll(User);

    if (customers.length === 0 || users.length === 0) {
      console.warn('No customers or users found. Cannot seed sites.');
      return;
    }

    const sites: Site[] = [];
    for (let i = 0; i < 20; i++) {
      const location = new Location();
      location.address = faker.location.streetAddress({ useFullAddress: true });
      location.latitude = faker.location.latitude();
      location.longitude = faker.location.longitude();
      location.postcode = faker.location.zipCode();
      location.placeId = faker.string.uuid();
      location.tolerableRadius = 500;

      sites.push(
        em.create(Site, {
          title: faker.location.streetAddress(),
          description: faker.lorem.sentence(),
          location: location,
          customer: faker.helpers.arrayElement(customers),
          createdBy: faker.helpers.arrayElement(users),
        }),
      );
    }

    em.persist(sites);
    await em.flush();
  }
}
