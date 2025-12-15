import { EntityDiff } from '@/common/entityPatcher.service';
import { BaseEvent } from './base.event';
import { IncidentReport } from '@/entities/incident.entity';

export class IncidentUpdatedEvent extends BaseEvent {
  constructor(input?: Partial<IncidentUpdatedEvent>) {
    super(input);
  }

  userId!: string;

  incidentId!: string;

  diff: EntityDiff<IncidentReport>[];
}
