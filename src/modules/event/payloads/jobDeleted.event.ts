import { BaseEvent } from './base.event';

export class JobDeletedEvent extends BaseEvent {
  constructor(input?: Partial<JobDeletedEvent>) {
    super(input);
  }

  userId!: string;

  jobTitle!: string;
}
