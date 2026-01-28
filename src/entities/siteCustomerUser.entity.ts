import { Entity, ManyToOne, Ref } from '@mikro-orm/core';
import { CustomerUser } from './customerUser.entity';
import { Site } from './site.entity';
import { BaseEntity } from './base.entity';

@Entity()
export class SiteCustomerUser extends BaseEntity {
  @ManyToOne(() => Site, { deleteRule: 'cascade', eager: true })
  site!: Ref<Site>;

  @ManyToOne(() => CustomerUser, { deleteRule: 'cascade', eager: true })
  customerUser!: Ref<CustomerUser>;
}
