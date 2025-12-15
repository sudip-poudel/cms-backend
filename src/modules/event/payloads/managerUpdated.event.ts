import { EntityDiff } from '@/common/entityPatcher.service';
import { BaseEvent } from './base.event';
import { CustomerUser } from '@/entities/customerUser.entity';

export class ManagerUpdatedEvent extends BaseEvent {
  constructor(input?: Partial<ManagerUpdatedEvent>) {
    super(input);
  }

  userId: string;

  managerId: string;

  diff: EntityDiff<CustomerUser>;
}
