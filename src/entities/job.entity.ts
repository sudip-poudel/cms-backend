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
import { Staff } from './staff.entity';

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

  @OneToOne(() => Site, (s) => s.job, { owner: true, nullable: true })
  site: Rel<Site> | null;

  @Property({ type: 'timestamptz' })
  startAt!: Date;

  @ManyToOne(() => User)
  createdBy!: User;

  @ManyToOne(() => Staff, { nullable: true })
  assignedTo?: Staff | null;

  @Property({ type: 'timestamptz', nullable: true })
  endedAt?: Date | null;

  @ManyToOne(() => User, { nullable: true })
  endedBy?: User | null;
}
