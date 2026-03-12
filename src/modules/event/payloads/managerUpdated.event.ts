import { EntityDiff } from '@/common/entityPatcher.service';
import { BaseEvent } from './base.event';
import { User } from '@/entities/user.entity';

export class ManagerUpdatedEvent extends BaseEvent {
  constructor(input?: Partial<ManagerUpdatedEvent>) {
    super(input);
  }

  userId!: string;

  managerId!: string;

  diff!: EntityDiff<User>[];
}
