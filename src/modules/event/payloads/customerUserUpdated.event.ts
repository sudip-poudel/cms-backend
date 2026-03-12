import { EntityDiff } from '@/common/entityPatcher.service';
import { BaseEvent } from './base.event';
import { User } from '@/entities/user.entity';

export class CustomerUserUpdatedEvent extends BaseEvent {
  constructor(input?: Partial<CustomerUserUpdatedEvent>) {
    super(input);
  }

  userId!: string;

  customerUserId!: string;

  diff!: EntityDiff<User>[];
}
