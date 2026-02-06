import {
  Collection,
  Entity,
  ManyToMany,
  ManyToOne,
  OneToMany,
  Property,
  Ref,
} from '@mikro-orm/core';
import { SoftDeletableEntity } from './softDeletable.entity';
import { User } from './user.entity';
import { Site } from './site.entity';
import { CustomerUser } from './customerUser.entity';
import { Manager } from './manager.entity';

@Entity()
export class Customer extends SoftDeletableEntity {
  @Property({ type: String })
  name!: string;

  @Property({ type: String, nullable: true })
  email: string | null;

  @OneToMany(() => Site, (s) => s.customer)
  sites = new Collection<Site>(this);

  @OneToMany(() => CustomerUser, (u) => u.customer)
  users = new Collection<CustomerUser>(this);

  @ManyToMany(() => Manager, (m) => m.customers, { owner: true })
  managers = new Collection<Manager>(this);

  @ManyToOne(() => User)
  createdBy!: Ref<User>;
}
