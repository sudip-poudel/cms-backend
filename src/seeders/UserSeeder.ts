import { Seeder } from '@mikro-orm/seeder';
import { EntityManager } from '@mikro-orm/postgresql';
import { User, AuthMode } from '../entities/user.entity';
import { UserRole } from '../entities/types/user';
import { faker } from '@faker-js/faker';
import * as bcrypt from 'bcrypt';

export class UserSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const users: User[] = [];
    const password = await bcrypt.hash('password123', 10);

    const existingAdmin = await em.findOne(User, {
      email: 'admin@example.com',
    });
    if (!existingAdmin) {
      // Create 1 Admin
      users.push(
        em.create(User, {
          fullName: 'Admin User',
          email: 'admin@example.com',
          authMode: AuthMode.PASSWORD,
          password,
          role: UserRole.ADMIN,
        }),
      );
    }

    // Create 5 Staff
    for (let i = 0; i < 5; i++) {
      users.push(
        em.create(User, {
          fullName: faker.person.fullName(),
          email: faker.internet.email(),
          authMode: AuthMode.PASSWORD,
          password,
          role: UserRole.CLEANER,
        }),
      );

      users.push(
        em.create(User, {
          fullName: faker.person.fullName(),
          email: faker.internet.email(),
          authMode: AuthMode.PASSWORD,
          password,
          role: UserRole.MANAGER,
        }),
      );
    }

    // Create 10 more Staff (simulating cleaners/managers if roles were distinct, but using STAFF for now)
    for (let i = 0; i < 10; i++) {
      users.push(
        em.create(User, {
          fullName: faker.person.fullName(),
          email: faker.internet.email(),
          authMode: AuthMode.PASSWORD,
          password,
          role: UserRole.CLEANER,
        }),
      );
    }

    // Create 5 Customers (Users representing customers if applicable, but Customer entity exists separately.
    // The Customer entity has a createdBy User. So we just need generic users for now.)

    // Check if we need to persist here or if em.flush() at the end is enough.
    // em.create just instantiates. We need em.persist().
    // Actually em.create(Entity, data) returns the entity. We can list them.

    /* 
       Note: The user request example used:
       em.persist(fakePosts.map(data => em.create(Post, data)));
       await em.flush();
    */

    // Let's persist all
    em.persist(users);
  }
}
