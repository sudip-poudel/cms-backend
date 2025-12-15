import { ManyToOne, Property, Ref } from '@mikro-orm/core';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';
import { CustomerUser } from './customerUser.entity';
import { TActivity } from './types';
import { Customer } from './customer.entity';

export class Activity<T extends TActivity> extends BaseEntity {
  @Property({ type: String })
  title: string;

  @Property({ type: String })
  type: T;

  @Property()
  description: string;

  @ManyToOne(() => User, { nullable: true })
  user: Ref<User> | null;

  @ManyToOne(() => CustomerUser, { nullable: true })
  customerUser: Ref<CustomerUser> | null;

  @ManyToOne(() => Customer, { nullable: true })
  customer: Ref<Customer> | null;
}
