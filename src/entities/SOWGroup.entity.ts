import { Collection, Entity, OneToMany, Property } from '@mikro-orm/postgresql';
import { BaseEntity } from './base.entity';
import { ScopeOfWork } from './ScopeOfWork.entity';

@Entity()
export class SOWGroup extends BaseEntity {
  @Property({ type: 'string' })
  title!: string;

  @Property({ type: 'string', nullable: true })
  description?: string | null;

  @OneToMany(() => ScopeOfWork, (sow) => sow.sowGroup)
  scopesOfWork = new Collection<ScopeOfWork>(this);
}
