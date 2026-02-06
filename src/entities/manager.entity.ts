import {
  Collection,
  Entity,
  ManyToMany,
  OneToMany,
  OneToOne,
  Ref,
} from '@mikro-orm/core';
import { User } from './user.entity';
import { SiteManager } from './siteManager.entity';
import { BaseEntity } from './base.entity';
import { Customer } from './customer.entity';

@Entity()
export class Manager extends BaseEntity {
  @OneToOne(() => User, { owner: true })
  user: Ref<User>;

  @OneToMany(() => SiteManager, (sm) => sm.manager)
  managedSites = new Collection<SiteManager>(this);

  @ManyToMany(() => Customer, (c) => c.managers, { mappedBy: 'managers' })
  customers = new Collection<Customer>(this);
}
