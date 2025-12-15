import { BaseEvent } from './base.event';

export class SiteCreatedEvent extends BaseEvent {
  constructor(input?: Partial<SiteCreatedEvent>) {
    super(input);
  }

  userId!: string;

  siteId!: string;
}
