import {
  Collection,
  Entity,
  ManyToOne,
  OneToMany,
  OneToOne,
  Property,
  Ref,
} from '@mikro-orm/core';
import { BaseEntity } from './base.entity';
import { Site } from './site.entity';
import { User } from './user.entity';
import { Asset } from './asset.entity';

@Entity()
export class IncidentReport extends BaseEntity {
  @Property({ type: String })
  title!: string;

  @Property({ type: String, nullable: true })
  description!: string | null;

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
