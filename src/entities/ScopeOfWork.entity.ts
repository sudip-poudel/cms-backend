import {
  Cascade,
  Collection,
  Entity,
  ManyToOne,
  OneToMany,
  Property,
  Rel,
} from '@mikro-orm/postgresql';
import { BaseEntity } from './base.entity';
import { SOWGroup } from './SOWGroup.entity';
import { User } from './user.entity';
import { Checklist } from './checklist.entity';

@Entity()
export class ScopeOfWork extends BaseEntity {
  @Property({ type: String })
  title!: string;

  @Property({ type: String, nullable: true })
  description: string | null;

  @ManyToOne(() => SOWGroup, { nullable: true })
  sowGroup: Rel<SOWGroup> | null;

  @OneToMany(() => Checklist, (checklist) => checklist.scopeOfWork, {
    cascade: [Cascade.PERSIST, Cascade.REMOVE],
  })
  checklist = new Collection<Checklist>(this);

  @ManyToOne(() => User)
  createdBy: Rel<User>;
}
