import {
  Entity,
  ManyToOne,
  OneToOne,
  Opt,
  Property,
  Rel,
} from '@mikro-orm/core';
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
  endedBy!: Rel<User> | null;

  @Property({ type: 'timestamptz', nullable: true })
  endedAt: Date | null;

  @ManyToOne(() => Customer, { joinColumn: 'customerId' })
  customer: Rel<Customer>;

  @Property({ type: String })
  customerId!: string & Opt;

  @ManyToOne(() => User, { joinColumn: 'createdById' })
  createdBy!: Rel<User>;

  @Property({ type: String })
  createdById!: string & Opt;

  @OneToOne(() => Asset, { nullable: true })
  image: Rel<Asset> | null;
}
