import { BaseEvent } from './base.event';

export class JobCreatedEvent extends BaseEvent {
  constructor(input?: Partial<JobCreatedEvent>) {
    super(input);
  }

  jobId!: string;

  userId!: string;
}
