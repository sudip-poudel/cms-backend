import {
  Collection,
  Entity,
  ManyToOne,
  OneToMany,
  OneToOne,
  Property,
} from '@mikro-orm/postgresql';
import { User } from './user.entity';
import { CheckListSows } from './checklistSow.entity';
import { Job } from './job.entity';
import { SoftDeletableEntity } from './softDeletable.entity';

@Entity()
export class Checklist extends SoftDeletableEntity {
  @Property({ type: String })
  name!: string;

  @OneToMany(() => CheckListSows, (checklistSows) => checklistSows.checklist)
  checklistSows = new Collection<CheckListSows>(this);

  @ManyToOne(() => User)
  createdBy!: User;

  @OneToOne(() => Job, (j) => j.checklist, { owner: true })
  job: Job;
}
