import { Entity, ManyToOne, Property, Ref } from '@mikro-orm/core';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';
import { TActivity } from './types';
import { Customer } from './customer.entity';
import { Job } from './job.entity';
import { Site } from './site.entity';
import { IncidentReport } from './incident.entity';
import { PrimitiveType } from '@/common/decorators';

export type ActivityDiff = {
  key: string;
  from: PrimitiveType;
  to: PrimitiveType;
};

@Entity()
export class Activity<T extends TActivity> extends BaseEntity {
  @Property({ type: String })
  title: string;

  @Property({ type: String })
  type: T;

  @Property({ type: 'jsonb', defaultRaw: "'[]'::jsonb" })
  diff: ActivityDiff[];

  @Property()
  description: string;

  @ManyToOne(() => User, { nullable: true })
  user: Ref<User> | null;

  @ManyToOne(() => Customer, { nullable: true })
  customer: Ref<Customer> | null;

  @ManyToOne(() => Job, { nullable: true })
  job: Ref<Job> | null;

  @ManyToOne(() => Site, { nullable: true })
  site: Ref<Site> | null;

  @ManyToOne(() => IncidentReport, { nullable: true })
  incident: Ref<IncidentReport> | null;
}
