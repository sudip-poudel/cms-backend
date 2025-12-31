import {
  Collection,
  Entity,
  Enum,
  ManyToOne,
  OneToMany,
  Opt,
  Property,
} from '@mikro-orm/postgresql';
import { Job } from './job.entity';
import { SoftDeletableEntity } from './softDeletable.entity';
import { ScopeOfWork } from './ScopeOfWork.entity';
import { Asset } from './asset.entity';
import { ScopeOfWorkStatus } from './types/checkList';

@Entity()
export class Checklist extends SoftDeletableEntity {
  @Enum({ items: () => ScopeOfWorkStatus, default: ScopeOfWorkStatus.PENDING })
  status: ScopeOfWorkStatus & Opt = ScopeOfWorkStatus.PENDING;

  @Property({ type: String, nullable: true })
  remarks: string | null;

  @ManyToOne(() => ScopeOfWork, { eager: true, deleteRule: 'cascade' })
  scopeOfWork!: ScopeOfWork;

  @OneToMany(() => Asset, (asset) => asset.checklistSow, { nullable: true })
  attachments = new Collection<Asset>(this);

  @ManyToOne(() => Job, { deleteRule: 'cascade' })
  job: Job;
}
