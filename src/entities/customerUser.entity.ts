import {
  Collection,
  Entity,
  ManyToOne,
  OneToMany,
  OneToOne,
  Ref,
} from '@mikro-orm/core';
import { SoftDeletableEntity } from './softDeletable.entity';
import { Customer } from './customer.entity';
import { User } from './user.entity';
import { SiteCustomerUser } from './siteCustomerUser.entity';

@Entity()
export class CustomerUser extends SoftDeletableEntity {
  @OneToOne(() => User, { owner: true })
  user: Ref<User>;

  @ManyToOne(() => Customer)
  customer: Ref<Customer>;

  @OneToMany(() => SiteCustomerUser, (scu) => scu.customerUser)
  assignedSites = new Collection<SiteCustomerUser>(this);
}
