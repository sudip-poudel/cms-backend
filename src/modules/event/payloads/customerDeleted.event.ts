import { BaseEvent } from './base.event';

export class CustomerDeletedEvent extends BaseEvent {
  constructor(input?: Partial<CustomerDeletedEvent>) {
    super(input);
  }

  userId!: string;

  customerName!: string;
}
