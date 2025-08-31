import { ManyToOne, Property, Rel } from '@mikro-orm/postgresql';
import { BaseEntity } from './base.entity';
import { SOWGroup } from './SOWGroup.entity';

export class ScopeOfWork extends BaseEntity {
  @Property({ type: String })
  title!: string;

  @Property({ type: String, nullable: true })
  description?: string | null;

  @ManyToOne(() => SOWGroup)
  sowGroup: Rel<SOWGroup>;
}
