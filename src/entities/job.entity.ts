import {
  Entity,
  ManyToOne,
  OneToOne,
  Opt,
  Property,
  Rel,
} from '@mikro-orm/core';
import { Checklist } from './checklist.entity';
import { User } from './user.entity';
import { Site } from './site.entity';
import { SoftDeletableEntity } from './softDeletable.entity';

@Entity()
export class Job extends SoftDeletableEntity {
  @Property({ type: String })
  title!: string;

  @Property({ type: String, nullable: true })
  description: string | null;

  @Property({ type: Number, default: 0, autoincrement: true })
  jobNumber!: number & Opt;

  @OneToOne(() => Checklist, (c) => c.job)
  checklist: Checklist;

  @OneToOne(() => Site, (s) => s.job, { owner: true, nullable: true })
  site: Rel<Site> | null;

  @Property({ type: 'timestamptz' })
  startAt!: Date;

  @ManyToOne(() => User)
  createdBy!: User;

  @Property({ type: 'timestamptz', nullable: true })
  endedAt?: Date | null;

  @ManyToOne(() => User, { nullable: true })
  endedBy?: User | null;
}
