import { Seeder } from '@mikro-orm/seeder';
import { EntityManager } from '@mikro-orm/postgresql';
import { UserSeeder } from './UserSeeder';
import { CustomerSeeder } from './CustomerSeeder';
import { SiteSeeder } from './SiteSeeder';
import { JobSeeder } from './JobSeeder';
import { CustomerUserSeeder } from './CustomerUserSeeder';
import { SiteManagerSeeder } from './SiteManagerSeeder';
import { SiteCleanerSeeder } from './SiteCleanerSeeder';
import { SOWGroupSeeder } from './SOWGroupSeeder';
import { SOWSeeder } from './SOWSeeder';
import { CleanerSeeder } from './CleanerSeeder';
import { ManagerSeeder } from './ManagerSeeder';
import { SiteCustomerUserSeeder } from './SiteCustomerUserSeeder';

export class DatabaseSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    await this.call(em, [
      UserSeeder,
      CustomerSeeder,
      CustomerUserSeeder,
      CleanerSeeder,
      ManagerSeeder,
      SiteSeeder,
      SiteCustomerUserSeeder,
      SiteManagerSeeder,
      SiteCleanerSeeder,
      SOWGroupSeeder,
      SOWSeeder,
      JobSeeder,
    ]);
  }
}
