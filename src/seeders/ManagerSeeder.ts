import { Seeder } from '@mikro-orm/seeder';
import { EntityManager } from '@mikro-orm/postgresql';
import { Manager } from '../entities/manager.entity';
import { User } from '../entities/user.entity';
import { UserRole } from '../entities/types/user';

export class ManagerSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const managerUsers = await em.find(User, { role: UserRole.MANAGER });

    if (managerUsers.length === 0) {
      console.warn('No manager users found. Cannot seed managers.');
      return;
    }

    const existingManagers = await em.findAll(Manager);
    const existingUserIds = new Set(
      existingManagers.map((manager) => manager.user.id),
    );

    const managers = managerUsers
      .filter((user) => !existingUserIds.has(user.id))
      .map((user) => em.create(Manager, { user }));

    if (managers.length === 0) {
      console.warn('All manager users already have manager profiles.');
      return;
    }

    await em.persist(managers).flush();
  }
}
