import { BaseEvent } from './base.event';

export class IncidentCreatedEvent extends BaseEvent {
  constructor(input?: Partial<IncidentCreatedEvent>) {
    super(input);
  }

  userId!: string;

  incidentId!: string;
}
