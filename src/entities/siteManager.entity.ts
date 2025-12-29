import { Entity, ManyToOne, Ref, Unique } from '@mikro-orm/core';
import { BaseEntity } from './base.entity';
import { Site } from './site.entity';
import { CustomerUser } from './customerUser.entity';

@Unique({ properties: ['site', 'manager'] })
@Entity()
export class SiteManager extends BaseEntity {
  @ManyToOne(() => Site, { deleteRule: 'cascade' })
  site!: Site;

  @ManyToOne(() => CustomerUser, { deleteRule: 'cascade' })
  manager!: CustomerUser;
}
