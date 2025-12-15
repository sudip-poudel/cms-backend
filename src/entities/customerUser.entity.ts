import { Entity, ManyToOne, OneToOne, Property, Ref } from '@mikro-orm/core';
import { SoftDeletableEntity } from './softDeletable.entity';
import { Customer } from './customer.entity';
import { Asset } from './asset.entity';
import { User } from './user.entity';

@Entity()
export class CustomerUser extends SoftDeletableEntity {
  @Property({ type: String })
  fullName!: string;

  @Property({ type: String })
  email: string;

  @OneToOne(() => User, { nullable: true })
  endedBy: Ref<User> | null;

  @Property({ type: 'timestamptz', nullable: true })
  endedAt: Date | null;

  @ManyToOne(() => Customer, { joinColumn: 'customerId' })
  customer: Ref<Customer>;

  @ManyToOne(() => User, { joinColumn: 'createdById' })
  createdBy!: Ref<User>;

  @OneToOne(() => Asset, { nullable: true })
  image: Ref<Asset> | null;
}
