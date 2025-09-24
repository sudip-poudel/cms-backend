import {
  Cascade,
  Entity,
  ManyToOne,
  OneToOne,
  Property,
} from '@mikro-orm/postgresql';
import { Location } from './location.entity';
import { User } from './user.entity';
import { Staff } from './staff.entity';
import { Job } from './job.entity';
import { SoftDeletableEntity } from './softDeletable.entity';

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

  @ManyToOne(() => Staff)
  belongsTo!: Staff;

  @OneToOne(() => Job, (j) => j.site, { nullable: true })
  job: Job | null;

  @ManyToOne(() => User)
  createdBy!: User;
}
