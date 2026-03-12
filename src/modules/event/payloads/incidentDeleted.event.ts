import { BaseEvent } from './base.event';

export class IncidentDeletedEvent extends BaseEvent {
  constructor(input?: Partial<IncidentDeletedEvent>) {
    super(input);
  }

  userId!: string;

  incidentTitle!: string;
}
