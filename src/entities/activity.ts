import { ManyToOne, Property, Rel } from '@mikro-orm/core';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';
import { CustomerUser } from './customerUser.entity';
import { TActivity } from './types';

export class Activity<T extends TActivity> extends BaseEntity {
  @Property()
  title: string;

  @Property()
  type: T;

  @Property()
  description: string;

  @ManyToOne(() => User, { nullable: true })
  user: Rel<User> | null;

  @ManyToOne(() => CustomerUser, { nullable: true })
  customerUser: Rel<CustomerUser> | null;
}
