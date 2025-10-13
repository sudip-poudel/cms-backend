import {
  Cascade,
  Collection,
  Entity,
  Enum,
  ManyToOne,
  OneToMany,
  OneToOne,
  Opt,
  Property,
  Rel,
} from '@mikro-orm/core';
import { Checklist } from './checklist.entity';
import { User } from './user.entity';
import { Site } from './site.entity';
import { SoftDeletableEntity } from './softDeletable.entity';
import { JobStatus } from './types/job';

@Entity()
export class Job extends SoftDeletableEntity {
  @Property({ type: String })
  title!: string;

  @Property({ type: String, nullable: true })
  description: string | null;

  @Property({ type: Number, default: 0, autoincrement: true })
  jobNumber!: number & Opt;

  @Enum({ items: () => JobStatus, default: JobStatus.SCHEDULED })
  status: JobStatus & Opt = JobStatus.SCHEDULED;

  @OneToMany(() => Checklist, (checklist) => checklist.job, {
    cascade: [Cascade.PERSIST],
  })
  checklists = new Collection<Checklist>(this);

  @ManyToOne(() => Site, { nullable: true, joinColumn: 'siteId' })
  site: Rel<Site> | null;

  @Property({ type: String, nullable: true })
  siteId: string | null;

  @Property({ type: 'timestamptz' })
  startAt!: Date;

  @ManyToOne(() => User, { joinColumn: 'createdById' })
  createdBy!: User;

  @Property({ type: String })
  createdById!: string & Opt;

  @ManyToOne(() => User, { nullable: true, joinColumn: 'assignedToId' })
  assignedTo?: User | null;

  @Property({ type: String, nullable: true })
  assignedToId?: string | null;

  @Property({ type: 'timestamptz', nullable: true })
  endedAt?: Date | null;

  @ManyToOne(() => User, { nullable: true })
  endedBy?: User | null;
}
