import {
  Cascade,
  Collection,
  Entity,
  ManyToOne,
  OneToMany,
  OneToOne,
  Opt,
  Property,
} from '@mikro-orm/postgresql';
import { Location } from './location.entity';
import { User } from './user.entity';
import { Job } from './job.entity';
import { SoftDeletableEntity } from './softDeletable.entity';
import { Customer } from './customer.entity';

@Entity()
export class Site extends SoftDeletableEntity {
  @Property({ type: String })
  title!: string;

  @Property({ type: String, nullable: true })
  description: string | null;

  @OneToOne(() => Location, (l) => l.site, {
    owner: true,
    cascade: [Cascade.ALL],
  })
  location: Location;

  @ManyToOne(() => Customer, { joinColumn: 'customerId' })
  customer!: Customer;

  @Property({ type: String })
  customerId: string & Opt;

  @OneToMany(() => Job, (j) => j.site, { nullable: true })
  job = new Collection<Job>(this);

  @ManyToOne(() => User)
  createdBy!: User;
}
