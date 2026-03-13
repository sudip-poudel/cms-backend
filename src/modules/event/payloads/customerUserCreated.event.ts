import { BaseEvent } from './base.event';

export class CustomerUserCreatedEvent extends BaseEvent {
  constructor(input?: Partial<CustomerUserCreatedEvent>) {
    super(input);
  }

  userId!: string;

  customerUserId!: string;
}
