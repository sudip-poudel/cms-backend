import { BaseEvent } from './base.event';

export class CustomerUserDeletedEvent extends BaseEvent {
  constructor(input?: Partial<CustomerUserDeletedEvent>) {
    super(input);
  }

  userId!: string;

  customerUserName!: string;
}
