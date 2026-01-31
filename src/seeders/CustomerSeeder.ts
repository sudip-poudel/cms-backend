import { Seeder } from '@mikro-orm/seeder';
import { EntityManager } from '@mikro-orm/postgresql';
import { Customer } from '../entities/customer.entity';
import { User } from '../entities/user.entity';
import { faker } from '@faker-js/faker';
import { UserRole } from '../entities/types/user';

export class CustomerSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const users = await em.findAll(User);
    if (users.length === 0) {
      console.warn('No users found. Cannot seed customers.');
      return;
    }

    const adminUser =
      users.find((user) => user.role === UserRole.ADMIN) ?? users[0];

    const customers: Customer[] = [];
    for (let i = 0; i < 10; i++) {
      customers.push(
        em.create(Customer, {
          name: faker.company.name(),
          email: faker.internet.email(),
          createdBy: adminUser,
        }),
      );
    }

    await em.persist(customers).flush();
  }
}
