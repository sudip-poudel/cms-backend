import { EntityDiff } from '@/common/entityPatcher.service';
import { Customer } from '@/entities';
import { BaseEvent } from './base.event';

export class CustomerUpdatedEvent extends BaseEvent {
  constructor(input?: Partial<CustomerUpdatedEvent>) {
    super(input);
  }

  userId!: string;

  customerId!: string;

  diff!: EntityDiff<Customer>[];
}
