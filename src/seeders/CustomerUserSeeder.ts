import { Seeder } from '@mikro-orm/seeder';
import { EntityManager } from '@mikro-orm/postgresql';
import { CustomerUser } from '../entities/customerUser.entity';
import { Customer } from '../entities/customer.entity';
import { User } from '../entities/user.entity';
import { faker } from '@faker-js/faker';
import { UserRole } from '@/entities/types';
import { AuthMode } from '../entities/user.entity';
import bcrypt from 'bcrypt';

export class CustomerUserSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const customers = await em.findAll(Customer);
    const users = await em.findAll(User);

    if (customers.length === 0 || users.length === 0) {
      console.warn('No customers or users found. Cannot seed customer users.');
      return;
    }

    const adminUser =
      users.find((user) => user.role === UserRole.ADMIN) ?? users[0];
    const password = await bcrypt.hash('password123', 10);

    const customerUsers: CustomerUser[] = [];
    const customerManagerUsers: User[] = [];
    // Create 3 users per customer
    for (const customer of customers) {
      for (let i = 0; i < 3; i++) {
        const customerManager = em.create(User, {
          role: UserRole.CUSTOMER_MANAGER,
          fullName: faker.person.fullName(),
          email: faker.internet.email(),
          authMode: AuthMode.PASSWORD,
          password,
          createdBy: adminUser,
        });
        customerManagerUsers.push(customerManager);

        customerUsers.push(
          em.create(CustomerUser, {
            user: customerManager,
            customer: customer,
          }),
        );
      }
    }

    await em.persist([...customerManagerUsers, ...customerUsers]).flush();
  }
}
