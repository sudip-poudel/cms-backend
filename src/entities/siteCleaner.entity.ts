import { Entity, ManyToOne, Ref, Unique } from '@mikro-orm/core';
import { BaseEntity } from './base.entity';
import { Site } from './site.entity';
import { User } from './user.entity';

@Unique({ properties: ['site', 'cleaner'] })
@Entity()
export class SiteCleaner extends BaseEntity {
  @ManyToOne(() => Site, { deleteRule: 'cascade' })
  site!: Site;

  @ManyToOne(() => User, { deleteRule: 'cascade' })
  cleaner!: User;
}
