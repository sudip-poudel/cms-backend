import { BaseEvent } from './base.event';

export class ManagerCreatedEvent extends BaseEvent {
  constructor(input?: Partial<ManagerCreatedEvent>) {
    super(input);
  }

  userId!: string;

  managerId!: string;
}
