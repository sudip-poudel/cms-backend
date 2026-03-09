import { BaseEvent } from './base.event';

export class JobAssignedEvent extends BaseEvent {
  constructor(input?: Partial<JobAssignedEvent>) {
    super(input);
  }

  fromUserId!: string | null;

  toUserId!: string;

  jobId!: string;

  userId!: string;
}
