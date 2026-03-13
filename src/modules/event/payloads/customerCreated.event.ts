import { BaseEvent } from './base.event';

export class CustomerCreatedEvent extends BaseEvent {
  constructor(input?: Partial<CustomerCreatedEvent>) {
    super(input);
  }

  userId!: string;

  customerId!: string;
}
