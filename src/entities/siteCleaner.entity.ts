import { Entity, ManyToOne, Unique } from '@mikro-orm/core';
import { BaseEntity } from './base.entity';
import { Site } from './site.entity';
import { Cleaner } from './cleaner.entity';

@Unique({ properties: ['site', 'cleaner'] })
@Entity()
export class SiteCleaner extends BaseEntity {
  @ManyToOne(() => Site, { deleteRule: 'cascade' })
  site!: Site;

  @ManyToOne(() => Cleaner, { deleteRule: 'cascade' })
  cleaner!: Cleaner;
}
