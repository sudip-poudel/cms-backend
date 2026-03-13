import { BaseEvent } from './base.event';

export class CleanerDeletedEvent extends BaseEvent {
  constructor(input?: Partial<CleanerDeletedEvent>) {
    super(input);
  }

  userId!: string;

  cleanerName!: string;
}
