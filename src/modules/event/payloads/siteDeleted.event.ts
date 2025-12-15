import { BaseEvent } from './base.event';

export class SiteDeletedEvent extends BaseEvent {
  constructor(input?: Partial<SiteDeletedEvent>) {
    super(input);
  }

  userId!: string;

  siteId!: string;
}
