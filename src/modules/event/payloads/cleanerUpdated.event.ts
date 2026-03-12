import { EntityDiff } from '@/common/entityPatcher.service';
import { BaseEvent } from './base.event';
import { User } from '@/entities/user.entity';

export class CleanerUpdatedEvent extends BaseEvent {
  constructor(input?: Partial<CleanerUpdatedEvent>) {
    super(input);
  }

  userId!: string;

  cleanerId!: string;

  diff!: EntityDiff<User>[];
}
