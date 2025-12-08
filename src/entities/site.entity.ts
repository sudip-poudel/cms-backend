import {
  Cascade,
  Collection,
  Entity,
  ManyToOne,
  OneToMany,
  OneToOne,
  Property,
} from '@mikro-orm/postgresql';
import { Location } from './location.entity';
import { User } from './user.entity';
import { Job } from './job.entity';
import { SoftDeletableEntity } from './softDeletable.entity';
import { Customer } from './customer.entity';
import { SiteCleaner } from './siteCleaner.entity';
import { SiteManager } from './siteManager.entity';
import { IncidentReport } from './incident.entity';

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

  @OneToMany(() => SiteCleaner, (sc) => sc.site, {
    nullable: true,
    cascade: [Cascade.ALL],
  })
  siteCleaners = new Collection<SiteCleaner>(this);

  @OneToMany(() => SiteManager, (sm) => sm.site, {
    nullable: true,
    cascade: [Cascade.ALL],
  })
  siteManagers = new Collection<SiteManager>(this);

  @OneToMany(() => IncidentReport, (ir) => ir.site, {
    nullable: true,
    cascade: [Cascade.ALL],
  })
  incidentReports = new Collection<IncidentReport>(this);

  @ManyToOne(() => Customer, { joinColumn: 'customerId' })
  customer!: Customer;

  @OneToMany(() => Job, (j) => j.site, { nullable: true })
  job = new Collection<Job>(this);

  @ManyToOne(() => User)
  createdBy!: User;
}
