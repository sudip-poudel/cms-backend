import { Entity, ManyToOne, Unique } from '@mikro-orm/core';
import { BaseEntity } from './base.entity';
import { Site } from './site.entity';
import { Manager } from './manager.entity';

@Unique({ properties: ['site', 'manager'] })
@Entity()
export class SiteManager extends BaseEntity {
  @ManyToOne(() => Site, { deleteRule: 'cascade' })
  site!: Site;

  @ManyToOne(() => Manager, { deleteRule: 'cascade' })
  manager!: Manager;
}
