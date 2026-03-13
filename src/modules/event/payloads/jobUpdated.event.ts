import { EntityDiff } from '@/common/entityPatcher.service';
import { Job } from '@/entities';
import { BaseEvent } from './base.event';

export class JobUpdatedEvent extends BaseEvent {
  constructor(input?: Partial<JobUpdatedEvent>) {
    super(input);
  }

  userId!: string;

  jobId!: string;

  diff!: EntityDiff<Job>[];
}
