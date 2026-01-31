import { Seeder } from '@mikro-orm/seeder';
import { EntityManager } from '@mikro-orm/postgresql';
import { Cleaner } from '../entities/cleaner.entity';
import { User } from '../entities/user.entity';
import { UserRole } from '../entities/types/user';

export class CleanerSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const cleanerUsers = await em.find(User, { role: UserRole.CLEANER });

    if (cleanerUsers.length === 0) {
      console.warn('No cleaner users found. Cannot seed cleaners.');
      return;
    }

    const existingCleaners = await em.findAll(Cleaner);
    const existingUserIds = new Set(
      existingCleaners.map((cleaner) => cleaner.user.id),
    );

    const cleaners = cleanerUsers
      .filter((user) => !existingUserIds.has(user.id))
      .map((user) => em.create(Cleaner, { user }));

    if (cleaners.length === 0) {
      console.warn('All cleaner users already have cleaner profiles.');
      return;
    }

    await em.persist(cleaners).flush();
  }
}
