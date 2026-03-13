import { BaseEvent } from './base.event';

export class CleanerCreatedEvent extends BaseEvent {
  constructor(input?: Partial<CleanerCreatedEvent>) {
    super(input);
  }

  userId!: string;

  cleanerId!: string;
}
