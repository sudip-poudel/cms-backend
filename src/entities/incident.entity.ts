import {
  Collection,
  Entity,
  Enum,
  ManyToOne,
  OneToMany,
  OneToOne,
  Opt,
  Property,
  Ref,
} from '@mikro-orm/core';
import { BaseEntity } from './base.entity';
import { Site } from './site.entity';
import { User } from './user.entity';
import { Asset } from './asset.entity';
import { IncidentPriority, IncidentStatus, IncidentType } from './types';

@Entity()
export class IncidentReport extends BaseEntity {
  @Property({ type: String })
  title!: string;

  @Property({ type: String, nullable: true })
  description!: string | null;

  @Enum({ items: () => IncidentType, default: IncidentType.ISSUE })
  type: IncidentType & Opt;

  @Enum({ items: () => IncidentPriority, default: IncidentPriority.LOW })
  priority: IncidentPriority & Opt;

  @Enum({ items: () => IncidentStatus, default: IncidentStatus.OPEN })
  status: IncidentStatus & Opt;

  @OneToMany(() => Asset, (a) => a.incidentReport, {
    nullable: true,
  })
  assets = new Collection<Asset>(this);

  @ManyToOne(() => Site, {
    deleteRule: 'cascade',
  })
  site!: Ref<Site>;

  @OneToOne(() => User, {
    deleteRule: 'set null',
    nullable: true,
  })
  reportedBy!: Ref<User> | null;
}
