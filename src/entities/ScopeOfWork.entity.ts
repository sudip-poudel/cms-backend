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
import { CheckListSows } from './checklistSow.entity';
import { User } from './user.entity';

@Entity()
export class ScopeOfWork extends BaseEntity {
  @Property({ type: String })
  title!: string;

  @Property({ type: String, nullable: true })
  description: string | null;

  @ManyToOne(() => SOWGroup, { nullable: true })
  sowGroup: Rel<SOWGroup> | null;

  @OneToMany(
    () => CheckListSows,
    (checklistSows) => checklistSows.scopeOfWork,
    {
      cascade: [Cascade.ALL],
    },
  )
  checkListSows = new Collection<CheckListSows>(this);

  @ManyToOne(() => User)
  createdBy: Rel<User>;
}
