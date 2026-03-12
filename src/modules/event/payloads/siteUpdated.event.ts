import { EntityDiff } from '@/common/entityPatcher.service';
import { BaseEvent } from './base.event';
import { Site } from '@/entities';

export class SiteUpdatedEvent extends BaseEvent {
  constructor(input?: Partial<SiteUpdatedEvent>) {
    super(input);
  }

  userId!: string;

  siteId!: string;

  diff!: EntityDiff<Site>[];
}
