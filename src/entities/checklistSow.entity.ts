import {
  Collection,
  Entity,
  Enum,
  ManyToOne,
  OneToMany,
  Opt,
} from '@mikro-orm/postgresql';
import { Checklist } from './checklist.entity';
import { ScopeOfWork } from './ScopeOfWork.entity';
import { BaseEntity } from './base.entity';
import { Asset } from './asset.entity';

export enum ScopeOfWorkStatus {
  PENDING = 'Pending',
  IN_PROGRESS = 'In Progress',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled',
}

@Entity()
export class CheckListSows extends BaseEntity {
  @ManyToOne(() => Checklist)
  checklist!: Checklist;

  @Enum({ items: () => ScopeOfWorkStatus, default: ScopeOfWorkStatus.PENDING })
  status: ScopeOfWorkStatus & Opt = ScopeOfWorkStatus.PENDING;

  @ManyToOne(() => ScopeOfWork, { eager: true })
  scopeOfWork!: ScopeOfWork;

  @OneToMany(() => Asset, (asset) => asset.checklistSow, { nullable: true })
  attachments = new Collection<Asset>(this);
}
